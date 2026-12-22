import { privacyPage } from '@/features/legal/content';
import { LegalPage, legalMetadata } from '@/features/legal/legal-page';

export const dynamic = 'force-static';

export const metadata = legalMetadata(privacyPage);

export default function Privacy() {
  return <LegalPage page={privacyPage} />;
}
