/**
 * Privacy and terms.
 *
 * DRAFT: written from what the site does today, not reviewed by Splash or a lawyer. While
 * LEGAL_IS_DRAFT is true both pages show a draft notice, stay out of search and are left out of
 * the sitemap. Text in [brackets] still needs a decision and renders as a marked slot.
 * TODO(Splash): approve or replace the text, then set LEGAL_IS_DRAFT to false.
 */
export const LEGAL_IS_DRAFT = true;

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface LegalPageContent {
  title: string;
  description: string;
  path: '/privacy' | '/terms';
  sections: LegalSection[];
}

export const privacyPage: LegalPageContent = {
  title: 'Privacy',
  description: 'What Elite Entrepreneurs collects through this website, why, and how to have it removed.',
  path: '/privacy',
  sections: [
    {
      heading: 'Who we are',
      paragraphs: [
        'This website is run by Elite Entrepreneurs in Toronto, Ontario, Canada. [Confirm the legal company name and mailing address.]',
      ],
    },
    {
      heading: 'What we collect',
      paragraphs: ['We collect what you type into our forms:'],
      list: [
        'Invite requests and speaker applications: your name, email, LinkedIn, city, company, role, industry, who you want to meet, and anything optional you add, such as your revenue range, your biggest obstacles, what you can offer or a talk topic.',
        'Partnership inquiries: your name, work email, company, role, LinkedIn, website, goals, audience, sponsorship experience, budget range, timing and how you found us.',
        'Newsletter and podcast sign-ups: your email address.',
      ],
    },
    {
      heading: 'How we use it',
      paragraphs: [
        'We use it to decide which events to invite you to, reply to you, plan partnerships, and send the emails you signed up for. We do not sell it.',
        'We share invite request details with event partners only if you tick the box that allows it.',
      ],
    },
    {
      heading: 'Where it is kept',
      paragraphs: [
        'We use outside services to run the site and store what you send, and some of them keep data outside Canada: Vercel (hosting), Notion (form records), Slack (team alerts), Beehiiv (newsletter) and Luma (event calendar and registration). [Confirm this list matches the tools in use at launch.]',
        'Luma has its own privacy policy, which applies when you register for an event there.',
      ],
    },
    {
      heading: 'Cookies and tracking',
      paragraphs: [
        '[Confirm once tracking is chosen.] We may use analytics and advertising tools (Meta, X, Google Analytics or Vercel Analytics) to see which pages and ads lead to sign-ups. These tools can set cookies and receive your IP address and the pages you visit. We do not send them your form answers.',
      ],
    },
    {
      heading: 'How long we keep it',
      paragraphs: ['[Decide how long form submissions are kept.]'],
    },
    {
      heading: 'Your choices',
      paragraphs: [
        'You can ask to see, correct or delete what we hold about you, or withdraw your consent, by emailing us. Every newsletter has an unsubscribe link. [Name the person responsible for privacy requests.]',
      ],
    },
  ],
};

export const termsPage: LegalPageContent = {
  title: 'Terms',
  description: 'The terms for using the Elite Entrepreneurs website.',
  path: '/terms',
  sections: [
    {
      heading: 'Using this website',
      paragraphs: [
        'This website is run by Elite Entrepreneurs in Toronto, Ontario, Canada. By using it you agree to these terms. [Confirm the legal company name.]',
      ],
    },
    {
      heading: 'Invites and applications',
      paragraphs: [
        'Sending an invite request, speaker application or partnership inquiry does not guarantee an invite, a speaking slot or a partnership. We choose who attends each event.',
        'Please give accurate information, and only send details about yourself or your own company.',
      ],
    },
    {
      heading: 'Events and tickets',
      paragraphs: [
        'Event registration and tickets are handled on Luma, and the details on each event page apply. [Add the refund, cancellation and transfer policy.]',
        '[Add the policy on photos and video taken at events.]',
      ],
    },
    {
      heading: 'Partnerships',
      paragraphs: ['Partnerships are agreed separately in writing. Nothing on this website is an offer or a price.'],
    },
    {
      heading: 'Content',
      paragraphs: [
        'The text, photos, video and logos on this website belong to Elite Entrepreneurs or to the people and companies they came from. Please ask before you reuse them.',
      ],
    },
    {
      heading: 'Links to other websites',
      paragraphs: ['We link to websites we do not run. Their own terms and privacy policies apply there.'],
    },
    {
      heading: 'Liability and governing law',
      paragraphs: ['[A lawyer should supply the limits on liability and confirm the governing law.]'],
    },
  ],
};
