import 'server-only';

/**
 * Minimal Notion API client (no SDK): one fetch wrapper with the API version pinned, a timeout,
 * and a short retry on rate limits and server errors. Server only: the token never reaches the
 * browser.
 *
 * API version 2025-09-03: a database holds one or more data sources, and the columns (the
 * "properties") live on the data source. Rows are created in a data source.
 */
export const NOTION_VERSION = '2025-09-03';
const API_URL = 'https://api.notion.com/v1';

/**
 * NOTION_API_BASE_URL points the client at a stand-in server for local tests. Loopback hosts
 * only, so a misconfigured value can never send the token anywhere else.
 */
function baseUrl(): string {
  const override = process.env.NOTION_API_BASE_URL;
  if (!override) return API_URL;
  try {
    const { hostname } = new URL(override);
    if (['localhost', '127.0.0.1', '[::1]'].includes(hostname)) return override.replace(/\/$/, '');
  } catch {}
  console.warn('[notion] NOTION_API_BASE_URL ignored: only loopback hosts are allowed.');
  return API_URL;
}
const TIMEOUT_MS = 8000;
const MAX_RETRIES = 2;

export class NotionError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'NotionError';
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function notionRequest<T>(
  token: string,
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  body?: unknown,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(`${baseUrl()}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': NOTION_VERSION,
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    });

    if (response.ok) return (await response.json()) as T;

    const retryable = response.status === 429 || response.status >= 500;
    if (retryable && attempt < MAX_RETRIES) {
      const retryAfter = Number(response.headers.get('retry-after'));
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter, 5) * 1000 : 500 * (attempt + 1));
      continue;
    }

    const detail = (await response.json().catch(() => null)) as { code?: string; message?: string } | null;
    throw new NotionError(response.status, detail?.code ?? 'unknown', detail?.message ?? response.statusText);
  }
}
