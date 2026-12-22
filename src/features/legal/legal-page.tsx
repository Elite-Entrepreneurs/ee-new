import type { Metadata } from 'next';
import { SlotText } from '@/components/ee/primitives';
import { SiteFooter } from '@/components/ee/site-footer';
import { SiteNav } from '@/components/ee/site-nav';
import { SmoothScroll } from '@/lib/motion/smooth-scroll';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { settingsForSubpage } from '@/lib/site-links';
import { getSiteSettings } from '@/services/content';
import { LEGAL_IS_DRAFT, type LegalPageContent } from './content';

export function legalMetadata(page: LegalPageContent): Metadata {
  return {
    ...buildPageMetadata({
      title: `${page.title} | Elite Entrepreneurs`,
      description: page.description,
      path: page.path,
    }),
    ...(LEGAL_IS_DRAFT ? { robots: { index: false, follow: false } } : {}),
  };
}

/** Shared layout of /privacy and /terms: plain text in one readable column. */
export async function LegalPage({ page }: { page: LegalPageContent }) {
  const settings = settingsForSubpage(await getSiteSettings());
  const { email } = settings.contact;
  return (
    <>
      <SiteNav brand={settings.brand} navigation={settings.navigation} contact={settings.contact} homeHref="/" />
      <main id="main-content" className="hm-page lg-page" tabIndex={-1}>
        <div className="wrap">
          <article className="lg">
            <h1 className="hm-h2">{page.title}</h1>
            {LEGAL_IS_DRAFT ? (
              <p className="lg__draft" role="note">
                <strong>Draft for review.</strong> This text is not final and has not been checked by a lawyer.
              </p>
            ) : null}
            {page.sections.map((section) => (
              <section key={section.heading} className="lg__section">
                <h2 className="lg__heading">{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>
                    <SlotText text={paragraph} />
                  </p>
                ))}
                {section.list ? (
                  <ul className="lg__list">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
            <section className="lg__section">
              <h2 className="lg__heading">Contact</h2>
              <p>
                Questions? Email{' '}
                <a className="tlink" href={`mailto:${email}`}>
                  {email}
                </a>
              </p>
            </section>
          </article>
        </div>
      </main>
      <SiteFooter settings={settings} />
      <SmoothScroll />
    </>
  );
}
