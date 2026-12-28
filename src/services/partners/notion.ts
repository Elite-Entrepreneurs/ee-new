import 'server-only';
import { BUDGET_LABELS, INTEREST_LABELS, type InquiryInput } from '@/features/partners/schema';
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
  Email: { type: 'email' },
  'Interested in': { type: 'multi_select', options: optionsFrom(INTEREST_LABELS, 'purple') },
  Budget: { type: 'select', options: optionsFrom(BUDGET_LABELS, 'green') },
  'Wants deck': { type: 'checkbox' },

  'Submission ID': { type: 'rich_text' },
};

function inquiryRow(input: InquiryInput, meta: InquiryMeta): NotionRow {
  return {
    Name: cell.title(input.name),
    Status: cell.select(STATUS_NEW),
    Submitted: cell.date(meta.submittedAt),

    Company: cell.text(input.company),
    Email: cell.email(input.email),
    'Interested in': cell.multiSelect(input.interests.map((key) => INTEREST_LABELS[key])),
    Budget: cell.select(BUDGET_LABELS[input.budget]),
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
