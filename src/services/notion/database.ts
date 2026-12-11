import 'server-only';
import { NotionError, notionRequest } from './client';
import { columnConfig, type NotionRow, type NotionSchema } from './properties';

/**
 * A Notion database used as a form's inbox.
 *
 * On first use (once per server instance) it looks up the database's data source and brings its
 * columns in line with the form's schema: missing columns are added, the title column is named
 * as the schema says, and nothing that already exists is changed or removed. So a new question
 * on a form only needs a new entry in its schema; the column appears with the next submission.
 * Columns you add by hand in Notion (notes, owner, tags…) are left alone.
 */

interface DataSourceProperty {
  id: string;
  name: string;
  type: string;
}

interface Ready {
  dataSourceId: string;
  /** Column name → type, as the data source has it now. */
  types: Map<string, string>;
}

const ready = new Map<string, Promise<Ready>>();

/** Accepts a bare id (with or without dashes) or a full Notion database URL. */
export function parseNotionId(value: string): string | null {
  const match = /([0-9a-f]{32})(?:[?#/]|$)/i.exec(value.replace(/-/g, ''));
  return match ? match[1]!.toLowerCase() : null;
}

async function prepare(token: string, databaseId: string, schema: NotionSchema): Promise<Ready> {
  const database = await notionRequest<{ data_sources?: { id: string }[] }>(token, 'GET', `/databases/${databaseId}`);
  const dataSourceId = database.data_sources?.[0]?.id;
  if (!dataSourceId) throw new NotionError(404, 'no_data_source', 'The database has no data source.');

  const source = await notionRequest<{ properties: Record<string, DataSourceProperty> }>(
    token,
    'GET',
    `/data_sources/${dataSourceId}`,
  );
  const existing = Object.values(source.properties);
  const types = new Map(existing.map((p) => [p.name, p.type]));

  const changes: Record<string, unknown> = {};
  const [titleName] = Object.entries(schema).find(([, column]) => column.type === 'title') ?? [];
  const currentTitle = existing.find((p) => p.type === 'title');
  if (titleName && currentTitle && currentTitle.name !== titleName && !types.has(titleName)) {
    changes[currentTitle.id] = { name: titleName };
    types.delete(currentTitle.name);
    types.set(titleName, 'title');
  }

  for (const [name, column] of Object.entries(schema)) {
    if (column.type === 'title') continue;
    const type = types.get(name);
    if (!type) {
      changes[name] = columnConfig(column);
      types.set(name, column.type);
    } else if (type !== column.type) {
      console.warn(`[notion] Column "${name}" is a ${type} column, expected ${column.type}; it will be left empty.`);
    }
  }

  if (Object.keys(changes).length > 0) {
    await notionRequest(token, 'PATCH', `/data_sources/${dataSourceId}`, { properties: changes });
  }
  return { dataSourceId, types };
}

function getReady(token: string, databaseId: string, schema: NotionSchema): Promise<Ready> {
  let entry = ready.get(databaseId);
  if (!entry) {
    entry = prepare(token, databaseId, schema);
    ready.set(databaseId, entry);
    // A failed lookup (network, missing access) is retried on the next submission.
    entry.catch(() => ready.delete(databaseId));
  }
  return entry;
}

/**
 * Adds one row. Cells whose column has a different type in Notion (changed by hand) are
 * skipped, so one edited column never blocks the whole submission.
 *
 * `uniqueBy` makes the write idempotent: if a row already has that value in that text column
 * (e.g. a submission id), it is returned instead of adding a second one. This covers a write
 * that reached Notion while its response was lost (a timeout), followed by a retry.
 */
export async function addRow(
  token: string,
  databaseId: string,
  schema: NotionSchema,
  row: NotionRow,
  uniqueBy?: { column: string; value: string },
): Promise<{ id: string; url: string; existing?: true }> {
  const { dataSourceId, types } = await getReady(token, databaseId, schema);

  if (uniqueBy && types.get(uniqueBy.column) === 'rich_text') {
    const found = await notionRequest<{ results: { id: string; url: string }[] }>(
      token,
      'POST',
      `/data_sources/${dataSourceId}/query`,
      { filter: { property: uniqueBy.column, rich_text: { equals: uniqueBy.value } }, page_size: 1 },
    );
    const match = found.results[0];
    if (match) return { id: match.id, url: match.url, existing: true };
  }

  const properties: NotionRow = {};
  for (const [name, value] of Object.entries(row)) {
    if (types.get(name) === schema[name]?.type) properties[name] = value;
  }
  return notionRequest<{ id: string; url: string }>(token, 'POST', '/pages', {
    parent: { type: 'data_source_id', data_source_id: dataSourceId },
    properties,
  });
}
