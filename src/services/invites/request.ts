import 'server-only';
import {
  BUYING_LABELS,
  FORMAT_LABELS,
  INDUSTRY_LABELS,
  MEET_LABELS,
  OBSTACLE_LABELS,
  REVENUE_LABELS,
  SOURCE_LABELS,
  TEAM_LABELS,
  type InviteInput,
} from '@/features/invite/schema';
import { getInviteIntegrations, type InviteIntegrations } from './config';
import { saveInviteToNotion } from './notion';

/**
 * Delivers an invite request to its records (Notion and/or a CRM webhook) and notifies Slack.
 *
 *  - Nothing configured        → `unavailable`. The visitor sees an error, never a fake success.
 *  - A record configured       → Notion and the CRM (whichever are set) are written in parallel;
 *                                it counts as delivered when at least one accepts it. Slack is
 *                                then notified, and its message flags any record that failed so
 *                                the request can be added by hand.
 *  - Only Slack configured     → Slack must accept it.
 *
 * A submission id travels with every request so the CRM can de-duplicate, and repeated calls
 * with the same id inside this server instance return the first result instead of resending.
 */

export type DeliveryResult = 'delivered' | 'unavailable' | 'failed';

export interface InviteMeta {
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

export function deliverInviteRequest(input: InviteInput, meta: InviteMeta): Promise<DeliveryResult> {
  const existing = recent.get(meta.submissionId);
  if (existing && Date.now() - existing.at < DEDUPE_TTL_MS) return existing.result;

  const result = send(input, meta, getInviteIntegrations());
  remember(meta.submissionId, result);
  // A failed attempt may be retried with the same id.
  void result.then((r) => r !== 'delivered' && recent.delete(meta.submissionId));
  return result;
}

async function send(input: InviteInput, meta: InviteMeta, integrations: InviteIntegrations) {
  const { notion, crm, slack } = integrations;
  if (!notion && !crm && !slack) {
    console.warn('[invite-request] No Notion, CRM or Slack destination configured; request not accepted.');
    return 'unavailable';
  }

  const [notionOk, crmOk] = await Promise.all([
    notion ? saveInviteToNotion(notion, input, meta) : null,
    crm
      ? post('crm', crm.url, crmPayload(input, meta), crm.token ? { Authorization: `Bearer ${crm.token}` } : undefined)
      : null,
  ]);

  const failed = [notionOk === false && 'Notion', crmOk === false && 'CRM'].filter((name): name is string =>
    Boolean(name),
  );
  let slackOk: boolean | null = null;
  if (slack) slackOk = await post('slack', slack.url, slackPayload(input, meta, failed));

  if (notion || crm) return notionOk || crmOk || slackOk ? 'delivered' : 'failed';
  return slackOk ? 'delivered' : 'failed';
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
      console.error(`[invite-request] ${name} responded ${response.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`[invite-request] ${name} request failed:`, error instanceof Error ? error.message : error);
    return false;
  }
}

const list = <K extends string>(keys: readonly K[], labels: Record<K, string>) =>
  keys.map((key) => labels[key]).join(', ');

/** A label for an optional single choice; empty when it was not answered. */
const pick = <K extends string>(key: K | null | undefined, labels: Record<K, string>) => (key ? labels[key] : '');

/** "linkedin.com/in/x" → "https://linkedin.com/in/x", so the CRM and Slack get a working link. */
const withProtocol = (value: string) => (value && !/^https?:\/\//i.test(value) ? `https://${value}` : value);

/** Flat JSON, so any CRM workflow or automation tool can map the fields without code. */
function crmPayload(input: InviteInput, meta: InviteMeta) {
  const [firstName, ...rest] = input.name.split(/\s+/);
  return {
    submissionId: meta.submissionId,
    source: 'Invite request',
    submittedAt: meta.submittedAt.toISOString(),
    pageUrl: meta.pageUrl,
    name: input.name,
    firstName: firstName ?? input.name,
    lastName: rest.join(' '),
    email: input.email,
    phone: input.phone,
    linkedin: withProtocol(input.linkedin),
    instagram: input.instagram,
    city: input.city,
    company: input.company,
    role: input.role,
    website: withProtocol(input.website),
    industry: INDUSTRY_LABELS[input.industry],
    industryKey: input.industry,
    revenue: pick(input.revenue, REVENUE_LABELS),
    revenueKey: input.revenue ?? '',
    teamSize: pick(input.team, TEAM_LABELS),
    teamSizeKey: input.team ?? '',
    obstacles: list(input.obstacles, OBSTACLE_LABELS),
    obstacleKeys: input.obstacles,
    challenge: input.challenge,
    wantsToMeet: list(input.meet, MEET_LABELS),
    wantsToMeetKeys: input.meet,
    canOffer: input.offer,
    buyingNext6Months: list(input.buying, BUYING_LABELS),
    buyingKeys: input.buying,
    formats: list(input.formats, FORMAT_LABELS),
    formatKeys: input.formats,
    heardFrom: pick(input.source, SOURCE_LABELS),
    heardFromKey: input.source ?? '',
    referredBy: input.referrer,
    partnerConsent: input.partnerConsent,
    wantsToSpeak: input.speaking ?? false,
    talkTopic: input.talk ?? '',
  };
}

/** Escapes Slack mrkdwn control characters in visitor-supplied text. */
const esc = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function slackPayload(input: InviteInput, meta: InviteMeta, failed: string[]) {
  const field = (label: string, value: string) => ({ type: 'mrkdwn', text: `*${label}*\n${esc(value || '–')}` });
  const long = (label: string, value: string) =>
    value ? [{ type: 'section', text: { type: 'mrkdwn', text: `*${label}*\n${esc(value)}` } }] : [];

  const blocks: unknown[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: input.speaking ? 'New speaker application' : 'New invite request',
        emoji: false,
      },
    },
    {
      type: 'section',
      fields: [
        field('Name', input.name),
        field('Company and role', `${input.company}, ${input.role}`),
        field('Email', input.email),
        field('LinkedIn', withProtocol(input.linkedin)),
        field('City', input.city),
        field('Industry', INDUSTRY_LABELS[input.industry]),
        field('Revenue', pick(input.revenue, REVENUE_LABELS)),
        field('Team', pick(input.team, TEAM_LABELS)),
      ],
    },
    {
      type: 'section',
      fields: [
        field('Stuck on', list(input.obstacles, OBSTACLE_LABELS) || 'Not answered'),
        field('Wants to meet', list(input.meet, MEET_LABELS)),
        field('Buying in the next 6 months', list(input.buying, BUYING_LABELS) || 'Not answered'),
        field('Formats', list(input.formats, FORMAT_LABELS) || 'Not answered'),
        field('Found us through', pick(input.source, SOURCE_LABELS) + (input.referrer ? ` (${input.referrer})` : '')),
        field('OK to share with partners', input.partnerConsent ? 'Yes' : 'No'),
      ],
    },
    ...long('Wants to speak about', input.talk ?? ''),
    ...long('In their words', input.challenge),
    ...long('What they can offer', input.offer),
    {
      type: 'context',
      elements: [{ type: 'mrkdwn', text: `Submission ${meta.submissionId} · ${meta.submittedAt.toISOString()}` }],
    },
  ];
  if (failed.length > 0) {
    const where = failed.join(' and ');
    blocks.splice(1, 0, {
      type: 'section',
      text: { type: 'mrkdwn', text: `:warning: *${where} sync failed.* Add this request to ${where} manually.` },
    });
  }
  return {
    text: esc(`New ${input.speaking ? 'speaker application' : 'invite request'} from ${input.name} (${input.company})`),
    blocks,
  };
}
