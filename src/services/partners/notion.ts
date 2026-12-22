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
import { addRow } from '@/services/notion/database';
import { cell, optionsFrom, type NotionRow, type NotionSchema } from '@/services/notion/properties';
import type { InquiryMeta } from './inquiry';

/**
 * The "Partner inquiries" database in Notion: one row per inquiry, one column per answer.
 * Works like services/invites/notion.ts: missing columns are created on the first submission,
 * and the site never changes a row after creating it. "Status" is for the team.
 */
const STATUS_NEW = 'New';

const INQUIRY_COLUMNS: NotionSchema = {
  Name: { type: 'title' },
  Status: {
    type: 'select',
    options: [
      { name: STATUS_NEW, color: 'blue' },
      { name: 'In conversation', color: 'yellow' },
      { name: 'Partner', color: 'green' },
      { name: 'Not a fit', color: 'gray' },
    ],
  },
  Submitted: { type: 'date' },

  Company: { type: 'rich_text' },
  Role: { type: 'rich_text' },
  Email: { type: 'email' },
  LinkedIn: { type: 'url' },
  Website: { type: 'url' },

  Partnership: { type: 'select', options: optionsFrom(PARTNERSHIP_LABELS, 'purple') },
  Outcomes: { type: 'multi_select', options: optionsFrom(OUTCOME_LABELS, 'blue') },
  'Wants to reach': { type: 'multi_select', options: optionsFrom(AUDIENCE_LABELS, 'pink') },
  'Event experience': { type: 'select', options: optionsFrom(EXPERIENCE_LABELS, 'brown') },
  Budget: { type: 'select', options: optionsFrom(BUDGET_LABELS, 'green') },
  Timing: { type: 'select', options: optionsFrom(TIMING_LABELS, 'orange') },

  'Anything else': { type: 'rich_text' },
  'Heard about us': { type: 'select', options: optionsFrom(SOURCE_LABELS, 'gray') },
  'Referred by': { type: 'rich_text' },
  'Wants deck': { type: 'checkbox' },

  'Submission ID': { type: 'rich_text' },
};

const labels = <K extends string>(keys: readonly K[], map: Record<K, string>) => keys.map((key) => map[key]);

/** "linkedin.com/in/x" → "https://linkedin.com/in/x", so the cell is a working link. */
const withProtocol = (value: string) => (value && !/^https?:\/\//i.test(value) ? `https://${value}` : value);

function inquiryRow(input: InquiryInput, meta: InquiryMeta): NotionRow {
  return {
    Name: cell.title(input.name),
    Status: cell.select(STATUS_NEW),
    Submitted: cell.date(meta.submittedAt),

    Company: cell.text(input.company),
    Role: cell.text(input.role),
    Email: cell.email(input.email),
    LinkedIn: cell.url(withProtocol(input.linkedin)),
    Website: cell.url(withProtocol(input.companyUrl)),

    Partnership: cell.select(PARTNERSHIP_LABELS[input.partnershipType]),
    Outcomes: cell.multiSelect(labels(input.outcomes, OUTCOME_LABELS)),
    'Wants to reach': cell.multiSelect(labels(input.audience, AUDIENCE_LABELS)),
    'Event experience': cell.select(EXPERIENCE_LABELS[input.experience]),
    Budget: cell.select(BUDGET_LABELS[input.budget]),
    Timing: cell.select(TIMING_LABELS[input.timing]),

    'Anything else': cell.text(input.goals),
    'Heard about us': cell.select(SOURCE_LABELS[input.source]),
    'Referred by': cell.text(input.referrer),
    'Wants deck': cell.checkbox(input.wantsDeck ?? false),

    'Submission ID': cell.text(meta.submissionId),
  };
}

export async function saveInquiryToNotion(
  notion: { token: string; databaseId: string },
  input: InquiryInput,
  meta: InquiryMeta,
): Promise<boolean> {
  try {
    // One row per submission, even if a timed-out write is retried.
    await addRow(notion.token, notion.databaseId, INQUIRY_COLUMNS, inquiryRow(input, meta), {
      column: 'Submission ID',
      value: meta.submissionId,
    });
    return true;
  } catch (error) {
    console.error('[partner-inquiry] Notion write failed:', error instanceof Error ? error.message : error);
    return false;
  }
}
