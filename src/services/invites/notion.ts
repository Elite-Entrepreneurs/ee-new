import 'server-only';
import { INDUSTRY_LABELS, MEET_LABELS, REVENUE_LABELS, fullName, type InviteInput } from '@/features/invite/schema';
import { addRow } from '@/services/notion/database';
import { cell, optionsFrom, type NotionRow, type NotionSchema } from '@/services/notion/properties';
import type { InviteMeta } from './request';

/**
 * The "Invite requests" database in Notion: one row per request, one column per answer.
 *
 * Columns are created automatically on the first submission (see services/notion/database.ts).
 * To add a question: add it to the form schema, then a column here and a cell in `inviteRow`.
 * Columns from earlier versions of the form stay in Notion untouched.
 * Columns follow the order of the form. "Status" is for the team to track each person: new
 * rows start as "New", and the site never changes a row after creating it.
 */
export const STATUS_NEW = 'New';

export const INVITE_COLUMNS: NotionSchema = {
  Name: { type: 'title' },
  Status: {
    type: 'select',
    options: [
      { name: STATUS_NEW, color: 'blue' },
      { name: 'Reviewing', color: 'yellow' },
      { name: 'Invited', color: 'green' },
      { name: 'Waitlist', color: 'orange' },
      { name: 'Declined', color: 'gray' },
    ],
  },
  Submitted: { type: 'date' },

  // About them
  Email: { type: 'email' },
  Phone: { type: 'phone_number' },
  LinkedIn: { type: 'url' },

  // Their business
  Company: { type: 'rich_text' },
  Industry: { type: 'select', options: optionsFrom(INDUSTRY_LABELS, 'purple') },
  Revenue: { type: 'select', options: optionsFrom(REVENUE_LABELS, 'green') },

  // Their room
  'Wants to meet': { type: 'multi_select', options: optionsFrom(MEET_LABELS, 'blue') },
  'Partner consent': { type: 'checkbox' },
  'Wants to speak': { type: 'checkbox' },
  'Talk topic': { type: 'rich_text' },

  // Bookkeeping
  'Submission ID': { type: 'rich_text' },
};

const labels = <K extends string>(keys: readonly K[], map: Record<K, string>) => keys.map((key) => map[key]);

/** "linkedin.com/in/x" → "https://linkedin.com/in/x", so the cell is a working link. */
const withProtocol = (value: string) => (value && !/^https?:\/\//i.test(value) ? `https://${value}` : value);

export function inviteRow(input: InviteInput, meta: InviteMeta): NotionRow {
  return {
    Name: cell.title(fullName(input)),
    Status: cell.select(STATUS_NEW),
    Submitted: cell.date(meta.submittedAt),

    Email: cell.email(input.email),
    Phone: cell.phone(input.phone),
    LinkedIn: cell.url(withProtocol(input.linkedin)),

    Company: cell.text(input.company),
    Industry: cell.select(INDUSTRY_LABELS[input.industry]),
    Revenue: cell.select(REVENUE_LABELS[input.revenue]),

    'Wants to meet': cell.multiSelect(labels(input.meet, MEET_LABELS)),
    'Partner consent': cell.checkbox(input.partnerConsent),
    'Wants to speak': cell.checkbox(input.speaking ?? false),
    'Talk topic': cell.text(input.talk),

    'Submission ID': cell.text(meta.submissionId),
  };
}

export async function saveInviteToNotion(
  notion: { token: string; databaseId: string },
  input: InviteInput,
  meta: InviteMeta,
): Promise<boolean> {
  try {
    // One row per submission, even if a timed-out write is retried.
    await addRow(notion.token, notion.databaseId, INVITE_COLUMNS, inviteRow(input, meta), {
      column: 'Submission ID',
      value: meta.submissionId,
    });
    return true;
  } catch (error) {
    console.error('[invite-request] Notion write failed:', error instanceof Error ? error.message : error);
    return false;
  }
}
