/**
 * Runs once when the Node.js server starts (Next.js instrumentation hook).
 *
 * Development only: prefer IPv4 when resolving hostnames. On some home and office networks IPv6
 * routes to services like api.notion.com stall, and Node tries IPv6 first, so every request
 * times out locally while working everywhere else. Production (Vercel) is left as is.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NODE_ENV !== 'production') {
    const dns = await import('node:dns');
    dns.setDefaultResultOrder('ipv4first');
  }
}
