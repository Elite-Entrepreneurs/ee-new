import { termsPage } from '@/features/legal/content';
import { LegalPage, legalMetadata } from '@/features/legal/legal-page';

export const dynamic = 'force-static';

export const metadata = legalMetadata(termsPage);

export default function Terms() {
  return <LegalPage page={termsPage} />;
}
