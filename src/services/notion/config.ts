import 'server-only';
import { parseNotionId } from './database';

/**
 * Notion credentials, read per request so a missing or malformed value never breaks the build.
 *
 * NOTION_TOKEN   The internal connection's API token (starts with "ntn_"). One token serves
 *                every form; each form has its own database setting (e.g.
 *                NOTION_INVITE_DATABASE_ID). The database must be shared with the connection
 *                (database ••• → Connections).
 */
export function getNotionToken(): string | null {
  const token = process.env.NOTION_TOKEN?.trim();
  return token ? token : null;
}

/** A database id from an environment variable: a bare id or the database's full URL. */
export function getNotionDatabaseId(variable: string): string | null {
  const value = process.env[variable]?.trim();
  if (!value) return null;
  const id = parseNotionId(value);
  if (!id) console.error(`[notion] ${variable} is not a Notion database id or URL.`);
  return id;
}
