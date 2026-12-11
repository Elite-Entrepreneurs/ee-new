import 'server-only';
import { z } from 'zod';
import { getNotionDatabaseId, getNotionToken } from '@/services/notion/config';

/**
 * Server-only configuration for invite requests. Nothing here reaches the browser. Each
 * destination is optional so the site still builds without credentials; the API route refuses
 * requests (503) until at least one destination is configured.
 *
 * INVITE_CRM_WEBHOOK_URL     Endpoint that receives each request as flat JSON (a HubSpot or
 *                            GoHighLevel inbound workflow webhook, Zapier, Make, n8n, Airtable
 *                            automation, or your own endpoint). The CRM is the system of record.
 * INVITE_CRM_WEBHOOK_TOKEN   Optional. Sent as `Authorization: Bearer <token>`.
 * SLACK_INVITE_WEBHOOK_URL   Slack incoming-webhook URL for the channel that is notified.
 * NOTION_INVITE_DATABASE_ID  The "Invite requests" Notion database (id or full URL), with
 *                            NOTION_TOKEN (see services/notion/config.ts). Each request becomes
 *                            a row; columns are created automatically.
 */
/** HTTPS only; plain HTTP is accepted for loopback hosts so the pipeline can be tested locally. */
const webhookUrl = z.url().refine((value) => {
  const url = new URL(value);
  return url.protocol === 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
}, 'must be an https:// URL');

const schema = z.object({
  INVITE_CRM_WEBHOOK_URL: webhookUrl.optional(),
  INVITE_CRM_WEBHOOK_TOKEN: z.string().min(1).optional(),
  SLACK_INVITE_WEBHOOK_URL: webhookUrl.optional(),
});

export interface InviteIntegrations {
  notion: { token: string; databaseId: string } | null;
  crm: { url: string; token?: string } | null;
  slack: { url: string } | null;
}

/** Read per request (not at import) so a misconfigured variable never breaks the build. */
export function getInviteIntegrations(): InviteIntegrations {
  const parsed = schema.safeParse({
    INVITE_CRM_WEBHOOK_URL: process.env.INVITE_CRM_WEBHOOK_URL || undefined,
    INVITE_CRM_WEBHOOK_TOKEN: process.env.INVITE_CRM_WEBHOOK_TOKEN || undefined,
    SLACK_INVITE_WEBHOOK_URL: process.env.SLACK_INVITE_WEBHOOK_URL || undefined,
  });
  const token = getNotionToken();
  const databaseId = getNotionDatabaseId('NOTION_INVITE_DATABASE_ID');
  const notion = token && databaseId ? { token, databaseId } : null;

  if (!parsed.success) {
    console.error('[invite-request] Invalid integration configuration:', z.prettifyError(parsed.error));
    return { notion, crm: null, slack: null };
  }
  const env = parsed.data;
  return {
    notion,
    crm: env.INVITE_CRM_WEBHOOK_URL ? { url: env.INVITE_CRM_WEBHOOK_URL, token: env.INVITE_CRM_WEBHOOK_TOKEN } : null,
    slack: env.SLACK_INVITE_WEBHOOK_URL ? { url: env.SLACK_INVITE_WEBHOOK_URL } : null,
  };
}
