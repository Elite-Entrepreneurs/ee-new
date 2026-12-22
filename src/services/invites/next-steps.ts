import 'server-only';
import { siteConfig } from '@/config/site';
import type { InviteNextSteps } from '@/features/invite/components/invite-form';
import type { NewsletterCopy } from '@/services/content';
import { isNewsletterConfigured } from '@/services/newsletter/beehiiv';

/** The steps offered after an invite request: only those that actually work today. */
export const getInviteNextSteps = (newsletter: NewsletterCopy): InviteNextSteps => ({
  newsletter: isNewsletterConfigured() ? newsletter : null,
  whatsappUrl: siteConfig.whatsappGroupUrl,
});
