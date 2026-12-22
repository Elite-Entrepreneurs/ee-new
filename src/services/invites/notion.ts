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
import { addRow } from '@/services/notion/database';
import { cell, optionsFrom, type NotionRow, type NotionSchema } from '@/services/notion/properties';
import type { InviteMeta } from './request';

/**
 * The "Invite requests" database in Notion: one row per request, one column per answer.
 *
 * Columns are created automatically on the first submission (see services/notion/database.ts).
 * To add a question: add it to the form schema, then a column here and a cell in `inviteRow`.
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
  Instagram: { type: 'rich_text' },
  City: { type: 'rich_text' },

  // Their business
  Company: { type: 'rich_text' },
  Role: { type: 'rich_text' },
  Website: { type: 'url' },
  Industry: { type: 'select', options: optionsFrom(INDUSTRY_LABELS, 'purple') },
  Revenue: { type: 'select', options: optionsFrom(REVENUE_LABELS, 'green') },
  'Team size': { type: 'select', options: optionsFrom(TEAM_LABELS, 'brown') },

  // Right now
  'Stuck on': { type: 'multi_select', options: optionsFrom(OBSTACLE_LABELS, 'red') },
  'Biggest challenge': { type: 'rich_text' },
  'Wants to meet': { type: 'multi_select', options: optionsFrom(MEET_LABELS, 'blue') },
  'Can offer': { type: 'rich_text' },
  'Buying in next 6 months': { type: 'multi_select', options: optionsFrom(BUYING_LABELS, 'yellow') },

  // Events
  'Interested formats': { type: 'multi_select', options: optionsFrom(FORMAT_LABELS, 'pink') },
  'Heard about us': { type: 'select', options: optionsFrom(SOURCE_LABELS, 'gray') },
  'Referred by': { type: 'rich_text' },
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
    Name: cell.title(input.name),
    Status: cell.select(STATUS_NEW),
    Submitted: cell.date(meta.submittedAt),

    Email: cell.email(input.email),
    Phone: cell.phone(input.phone),
    LinkedIn: cell.url(withProtocol(input.linkedin)),
    Instagram: cell.text(input.instagram),
    City: cell.text(input.city),

    Company: cell.text(input.company),
    Role: cell.text(input.role),
    Website: cell.url(withProtocol(input.website)),
    Industry: cell.select(INDUSTRY_LABELS[input.industry]),
    Revenue: cell.select(input.revenue ? REVENUE_LABELS[input.revenue] : null),
    'Team size': cell.select(input.team ? TEAM_LABELS[input.team] : null),

    'Stuck on': cell.multiSelect(labels(input.obstacles, OBSTACLE_LABELS)),
    'Biggest challenge': cell.text(input.challenge),
    'Wants to meet': cell.multiSelect(labels(input.meet, MEET_LABELS)),
    'Can offer': cell.text(input.offer),
    'Buying in next 6 months': cell.multiSelect(labels(input.buying, BUYING_LABELS)),

    'Interested formats': cell.multiSelect(labels(input.formats, FORMAT_LABELS)),
    'Heard about us': cell.select(input.source ? SOURCE_LABELS[input.source] : null),
    'Referred by': cell.text(input.referrer),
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
