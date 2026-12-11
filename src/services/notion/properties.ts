/**
 * Column definitions and cell values for Notion databases.
 *
 * A form describes its database once, as a `NotionSchema` (column name → column type), and maps
 * each submission to a `NotionRow` with the builders below. The same schema is used to create
 * missing columns (database.ts) and to check a row before it is written, so the two never drift.
 */

export type SelectColor =
  'default' | 'gray' | 'brown' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink' | 'red';

export interface SelectOption {
  name: string;
  color?: SelectColor;
}

export type NotionColumn =
  | { type: 'title' }
  | { type: 'rich_text' }
  | { type: 'email' }
  | { type: 'url' }
  | { type: 'phone_number' }
  | { type: 'checkbox' }
  | { type: 'date' }
  | { type: 'number' }
  | { type: 'select'; options?: SelectOption[] }
  | { type: 'multi_select'; options?: SelectOption[] };

export type NotionSchema = Record<string, NotionColumn>;

/** A Notion property value, as sent when creating a page. */
export type NotionValue = Record<string, unknown>;
export type NotionRow = Record<string, NotionValue>;

/** The column definition in the shape Notion expects when adding it to a data source. */
export function columnConfig(column: NotionColumn): Record<string, unknown> {
  switch (column.type) {
    case 'select':
    case 'multi_select':
      return { [column.type]: { options: (column.options ?? []).map((o) => ({ ...o, name: optionName(o.name) })) } };
    default:
      return { [column.type]: {} };
  }
}

/** Notion option names cannot contain commas (and are capped at 100 characters). */
export const optionName = (label: string) => label.replace(/,\s*/g, ' / ').slice(0, 100);

/** Rich text is limited to 2,000 characters per segment, so long answers are split. */
function textSegments(value: string) {
  const segments = [];
  for (let i = 0; i < value.length && segments.length < 100; i += 2000) {
    segments.push({ type: 'text', text: { content: value.slice(i, i + 2000) } });
  }
  return segments;
}

const orNull = (value: string | null | undefined) => (value && value.trim() ? value.trim() : null);

export const cell = {
  title: (value: string): NotionValue => ({ title: textSegments(value) }),
  text: (value: string | null | undefined): NotionValue => ({ rich_text: textSegments(value?.trim() ?? '') }),
  email: (value: string | null | undefined): NotionValue => ({ email: orNull(value) }),
  url: (value: string | null | undefined): NotionValue => ({ url: orNull(value) }),
  phone: (value: string | null | undefined): NotionValue => ({ phone_number: orNull(value) }),
  checkbox: (value: boolean): NotionValue => ({ checkbox: value }),
  date: (value: Date): NotionValue => ({ date: { start: value.toISOString() } }),
  number: (value: number | null | undefined): NotionValue => ({ number: value ?? null }),
  select: (label: string | null | undefined): NotionValue => ({ select: label ? { name: optionName(label) } : null }),
  multiSelect: (labels: readonly string[]): NotionValue => ({
    multi_select: labels.map((label) => ({ name: optionName(label) })),
  }),
};

/** Select options from a set of labels, in order, with one colour for the whole column. */
export const optionsFrom = (labels: Record<string, string>, color: SelectColor = 'default'): SelectOption[] =>
  Object.values(labels).map((name) => ({ name, color }));
