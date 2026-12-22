import 'server-only';
import {
  AUDIENCE_LABELS,
  BUDGET_LABELS,
  EXPERIENCE_LABELS,
  OUTCOME_LABELS,
  PARTNERSHIP_LABELS,
  SOURCE_LABELS,
  TIMING_LABELS,
  type InquiryInput,
} from '@/features/partners/schema';
import { getInquiryIntegrations, type InquiryIntegrations } from './config';
import { saveInquiryToNotion } from './notion';

/**
 * Delivers a partnership inquiry to its records (Notion and/or a CRM webhook) and notifies Slack.
 *
 *  - Nothing configured        → `unavailable`. The visitor sees an error, never a fake success.
 *  - A record configured       → Notion and the CRM (whichever are set) are written in parallel.
 *                                Slack is then notified, and its message flags any record that
 *                                failed. Delivered when at least one destination accepts it.
 *  - Only Slack configured     → Slack must accept it.
 *
 * A submission id travels with every request so the CRM can de-duplicate, and repeated calls
 * with the same id inside this server instance return the first result instead of resending.
 */

export type DeliveryResult = 'delivered' | 'unavailable' | 'failed';

export interface InquiryMeta {
  submissionId: string;
  submittedAt: Date;
  pageUrl: string;
}

const TIMEOUT_MS = 8000;
const DEDUPE_TTL_MS = 15 * 60 * 1000;
const recent = new Map<string, { at: number; result: Promise<DeliveryResult> }>();

function remember(id: string, result: Promise<DeliveryResult>) {
  const now = Date.now();
  for (const [key, entry] of recent) if (now - entry.at > DEDUPE_TTL_MS) recent.delete(key);
  recent.set(id, { at: now, result });
}

export function deliverInquiry(input: InquiryInput, meta: InquiryMeta): Promise<DeliveryResult> {
  const existing = recent.get(meta.submissionId);
  if (existing && Date.now() - existing.at < DEDUPE_TTL_MS) return existing.result;

  const result = send(input, meta, getInquiryIntegrations());
  remember(meta.submissionId, result);
  // A failed attempt may be retried with the same id.
  void result.then((r) => r !== 'delivered' && recent.delete(meta.submissionId));
  return result;
}

async function send(input: InquiryInput, meta: InquiryMeta, integrations: InquiryIntegrations) {
  const { notion, crm, slack } = integrations;
  if (!notion && !crm && !slack) {
    console.warn('[partner-inquiry] No Notion, CRM or Slack destination configured; inquiry not accepted.');
    return 'unavailable';
  }

  const [notionOk, crmOk] = await Promise.all([
    notion ? saveInquiryToNotion(notion, input, meta) : null,
    crm
      ? post('crm', crm.url, crmPayload(input, meta), crm.token ? { Authorization: `Bearer ${crm.token}` } : undefined)
      : null,
  ]);

  const failed = [notionOk === false && 'Notion', crmOk === false && 'CRM'].filter((name): name is string =>
    Boolean(name),
  );
  const slackOk = slack ? await post('slack', slack.url, slackPayload(input, meta, failed)) : null;

  return notionOk || crmOk || slackOk ? 'delivered' : 'failed';
}

async function post(name: string, url: string, body: unknown, headers?: Record<string, string>): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    });
    if (!response.ok) {
      console.error(`[partner-inquiry] ${name} responded ${response.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`[partner-inquiry] ${name} request failed:`, error instanceof Error ? error.message : error);
    return false;
  }
}

const list = <K extends string>(keys: readonly K[], labels: Record<K, string>) =>
  keys.map((key) => labels[key]).join(', ');

/** LinkedIn and website answers may omit the protocol; links in the CRM and Slack need it. */
const withProtocol = (value: string) => (value && !/^https?:\/\//i.test(value) ? `https://${value}` : value);

/** Flat JSON, so any CRM workflow or automation tool can map the fields without code. */
function crmPayload(input: InquiryInput, meta: InquiryMeta) {
  const [firstName, ...rest] = input.name.split(/\s+/);
  return {
    submissionId: meta.submissionId,
    source: 'Partners page inquiry',
    submittedAt: meta.submittedAt.toISOString(),
    pageUrl: meta.pageUrl,
    name: input.name,
    firstName: firstName ?? input.name,
    lastName: rest.join(' '),
    email: input.email,
    company: input.company,
    role: input.role,
    linkedin: withProtocol(input.linkedin),
    companyUrl: withProtocol(input.companyUrl),
    partnershipType: PARTNERSHIP_LABELS[input.partnershipType],
    partnershipTypeKey: input.partnershipType,
    outcomes: list(input.outcomes, OUTCOME_LABELS),
    outcomeKeys: input.outcomes,
    audience: list(input.audience, AUDIENCE_LABELS),
    audienceKeys: input.audience,
    experience: EXPERIENCE_LABELS[input.experience],
    experienceKey: input.experience,
    budget: BUDGET_LABELS[input.budget],
    budgetKey: input.budget,
    timing: TIMING_LABELS[input.timing],
    timingKey: input.timing,
    goals: input.goals,
    heardFrom: SOURCE_LABELS[input.source],
    heardFromKey: input.source,
    referrer: input.referrer,
    wantsDeck: input.wantsDeck ?? false,
  };
}

/** Escapes Slack mrkdwn control characters in visitor-supplied text. */
const esc = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function slackPayload(input: InquiryInput, meta: InquiryMeta, failed: string[]) {
  const field = (label: string, value: string) => ({ type: 'mrkdwn', text: `*${label}*\n${esc(value || '–')}` });
  const blocks: unknown[] = [
    { type: 'header', text: { type: 'plain_text', text: 'New partnership inquiry', emoji: false } },
    {
      type: 'section',
      fields: [
        field('Name', input.name),
        field('Company and role', `${input.company}, ${input.role}`),
        field('Work email', input.email),
        field('LinkedIn', withProtocol(input.linkedin)),
        field('Website', withProtocol(input.companyUrl) || 'Not answered'),
        field('Partnership', PARTNERSHIP_LABELS[input.partnershipType]),
        field('Budget', BUDGET_LABELS[input.budget]),
        field('Timing', TIMING_LABELS[input.timing]),
      ],
    },
    {
      type: 'section',
      fields: [
        field('Main outcomes', list(input.outcomes, OUTCOME_LABELS)),
        field('Wants to reach', list(input.audience, AUDIENCE_LABELS)),
        field('Event experience', EXPERIENCE_LABELS[input.experience]),
        field('Found us through', SOURCE_LABELS[input.source] + (input.referrer ? ` (${input.referrer})` : '')),
        ...(input.wantsDeck ? [field('Partner deck', 'Requested')] : []),
      ],
    },
    ...(input.goals
      ? [{ type: 'section', text: { type: 'mrkdwn', text: `*Anything else*\n${esc(input.goals)}` } }]
      : []),
    {
      type: 'context',
      elements: [{ type: 'mrkdwn', text: `Submission ${meta.submissionId} · ${meta.submittedAt.toISOString()}` }],
    },
  ];
  if (failed.length > 0) {
    const where = failed.join(' and ');
    blocks.splice(1, 0, {
      type: 'section',
      text: { type: 'mrkdwn', text: `:warning: *${where} sync failed.* Add this inquiry to ${where} manually.` },
    });
  }
  return { text: esc(`New partnership inquiry from ${input.name} (${input.company})`), blocks };
}
