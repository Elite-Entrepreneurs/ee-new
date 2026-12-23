/**
 * Content models for the site. These types are the contract between the content source
 * (static data today, Sanity later) and the presentation components.
 *
 * Rules:
 *  - Content only. Layout concerns (grid placement, animation hooks) live in components.
 *  - Raster images carry intrinsic dimensions so next/image can reserve space (no layout shift).
 *  - Only verified information. Where something is not confirmed yet (the next event's date,
 *    city, speakers or prices), the model has an explicit "announcement" state instead of
 *    placeholder facts.
 */

export interface Link {
  label: string;
  href: string;
  /** Opens in a new tab with rel="noopener noreferrer". */
  external?: boolean;
}

export interface ImageAsset {
  src: string;
  /** Empty string marks the image as decorative. */
  alt: string;
  width: number;
  height: number;
  /** CSS object-position for art direction, e.g. "50% 20%". */
  focus?: string;
}

/** A headline; `accent` is the closing phrase, set in the italic serif. */
export interface Headline {
  text: string;
  accent?: string;
}

// ─── Site-wide ────────────────────────────────────────────────────────────────

export interface Brand {
  name: string;
  shortName: string;
  tagline: string;
  /** Transparent single-colour mark, tinted with CSS (used as a mask). */
  mark: ImageAsset;
}

export interface Navigation {
  primary: Link[];
  cta: Link;
}

export interface ContactInfo {
  email: string;
  location: string;
}

export interface FooterContent {
  description: string;
  columns: { title: string; links: Link[] }[];
  /** Privacy and terms, in the bottom row. */
  legal: Link[];
  copyright: string;
  credit: Link;
}

export interface NewsletterCopy {
  placeholder: string;
  submitLabel: string;
  successMessage: string;
  /** Shown instead when Beehiiv asks the subscriber to confirm by email. */
  confirmMessage: string;
  errorMessage: string;
  /** Shown while no newsletter provider is connected. */
  unavailableMessage: string;
  invalidEmailMessage: string;
}

export interface SiteSettings {
  /** Facts about the organization for search engines and AI assistants (structured data). */
  organization: {
    description: string;
    founder: { name: string; sameAs: string[] };
    /** EE's own public profiles. */
    sameAs: string[];
  };
  brand: Brand;
  navigation: Navigation;
  contact: ContactInfo;
  footer: FooterContent;
  newsletter: NewsletterCopy;
}

// ─── Homepage ─────────────────────────────────────────────────────────────────
//
// Structure and copy follow the "EE Website: Page-by-Page Brief" (Home). Text in [brackets]
// is a placeholder from the brief: it renders as a visibly marked slot until real copy lands.

export interface HeroContent {
  /** `accent` closes the headline in the italic serif. */
  headline: Headline;
  lead: string;
  primaryCta: Link;
  secondaryCta: Link;
  /** Wide main photo and a small overlapping detail. */
  image: ImageAsset;
  inset: ImageAsset;
  /** Caption under the wide photo. */
  caption: string;
}

export interface ProofContent {
  /** Visible label above the logos, e.g. "Businesses in the room". */
  label: string;
  logos: { name: string; logo: ImageAsset }[];
}

/** The founder's story as an editorial pair: a big headline, and the story beside it. */
export interface StoryContent {
  /** `accent` closes the headline in the italic serif. */
  heading: Headline;
  paragraphs: string[];
  author: { name: string; photo: ImageAsset };
  cta: Link;
}

/** The formats as a photo mosaic. The first tile is the large one. */
export interface WaysInContent {
  heading: string;
  tiles: { name: string; text: string; href: string; image: ImageAsset }[];
}

export interface WhyContent {
  index: string;
  label: string;
  /** `accent` closes the headline in the italic serif. */
  heading: Headline;
  /** One idea per line. */
  lines: string[];
  /** The line given emphasis (the turn of the argument). */
  emphasis: string;
  body: string;
  /** Final line, set in the italic serif. */
  closing: string;
  cta: Link;
  /** Tall main photo and a smaller overlapping one. */
  images: [ImageAsset, ImageAsset];
}

export type AudienceIcon = 'store' | 'agency' | 'operator' | 'tech' | 'investor' | 'creator';

export interface AudienceContent {
  heading: string;
  lead: string;
  /** The kinds of people a guest will meet. */
  groups: { icon: AudienceIcon; title: string; text: string }[];
  /** One line on who the events are not for. */
  notFor: string;
}

/** The homepage's closing ask: how an invite works, and the button. */
export interface HomeInviteContent {
  heading: string;
  lead: string;
  cta: Link;
  steps: InviteStep[];
}

export interface EcosystemItem {
  name: string;
  text?: string;
  /** Link to the format's section on the Events page; omitted while it is not live. */
  href?: string;
  /** Status tag for formats that are not live yet. */
  status?: string;
  image: ImageAsset;
}

export interface EcosystemContent {
  index: string;
  label: string;
  heading: string;
  items: EcosystemItem[];
}

export interface CalendarContent {
  index: string;
  heading: string;
  /** Luma calendar id, used to read the upcoming events. */
  calendarId: string;
  /** Luma calendar embed (iframe src): shown if the events cannot be loaded. */
  embedUrl: string;
  /** Link to the same calendar on Luma. */
  link: Link;
  /** Under the list: the ask for people who want future invites. */
  ask?: { text: string; cta: Link };
}

export interface GalleryContent {
  index: string;
  heading: string;
  video: { src: string; poster: ImageAsset; playLabel: string };
  photos: ImageAsset[];
  /** The filmstrip version: `accent` closes the title in the italic serif. */
  title: Headline;
  intro: string;
  videoCaption: string;
  /** Photos set as printed frames, each with a short caption. */
  prints: { image: ImageAsset; caption: string }[];
}

export interface Testimonial {
  quote: string;
  name: string;
  company: string;
  /** Optional portrait; a monogram is shown without one. */
  photo?: ImageAsset;
}

export interface TestimonialsContent {
  index: string;
  heading: string;
  items: Testimonial[];
  /** The ask under the quotes. */
  cta: Link;
}

export interface PodcastContent {
  label: string;
  heading: string;
  text: string;
  cta: Link;
  image: ImageAsset;
}

export interface PartnerBandContent {
  heading: string;
  cta: Link;
  image: ImageAsset;
}

export interface NewsletterSectionContent {
  label: string;
  heading: string;
  /** One line under the heading on what subscribers get. */
  text?: string;
  submitLabel: string;
}

export interface SeoContent {
  title: string;
  description: string;
  /** Path relative to the site URL, e.g. "/". */
  path: string;
  ogImage?: ImageAsset;
}

export interface HomePageContent {
  seo: SeoContent;
  hero: HeroContent;
  proof: ProofContent;
  why: WhyContent;
  story: StoryContent;
  waysIn: WaysInContent;
  audience: AudienceContent;
  ecosystem: EcosystemContent;
  calendar: CalendarContent;
  gallery: GalleryContent;
  testimonials: TestimonialsContent;
  podcast: PodcastContent;
  /** Closing invitation for founders. */
  closing: HomeInviteContent;
  partnerBand: PartnerBandContent;
  newsletter: NewsletterSectionContent;
}

// ─── Partners page ────────────────────────────────────────────────────────────
//
// Structure and copy follow the Partners brief (sections 1 to 9, in order). Nothing is
// invented: partner quotes, contacts and results are optional and render as an explicit
// "story in progress" state until they are supplied.

export interface PartnersHeroContent {
  label: string;
  headline: Headline;
  lead: string;
  /** Main editorial photo and a smaller one from Elite's own events. */
  image: ImageAsset;
  inset: ImageAsset;
  insetCaption: string;
  /** The headline numbers shown under the hero. */
  facts: { value: string; label: string }[];
}

export interface PartnersAudienceContent {
  index: string;
  label: string;
  heading: string;
  /** One line under the heading on who the room is. */
  lead?: string;
  /** The kinds of people in the room, each with one line on why they matter to a partner. */
  items: { title: string; text: string }[];
  /** The closing line, set apart: the founders the room is built around. */
  highlight: string;
  image: ImageAsset;
  caption: string;
}

export interface PartnersWhyContent {
  index: string;
  label: string;
  heading: string;
  /** Short opening lines, filled in word by word on scroll. */
  lines: string[];
  body: string;
  benefits: { title: string; text?: string }[];
  images: [ImageAsset, ImageAsset];
}

export interface PartnersBenefitsContent {
  index: string;
  label: string;
  heading: string;
  /** One line under the heading. */
  lead?: string;
  items: { title: string; text: string }[];
}

export interface PartnershipOption {
  title: string;
  image: ImageAsset;
}

export interface PartnersWaysContent {
  index: string;
  label: string;
  heading: string;
  options: PartnershipOption[];
}

export interface FounderContent {
  index: string;
  label: string;
  name: string;
  /** Full name, for the caption and alt text. */
  fullName: string;
  role: string;
  portrait: ImageAsset;
  credentials: { label: string; text: string; logo?: ImageAsset }[];
  links: Link[];
}

export interface PartnerStory {
  partner: string;
  logo: ImageAsset;
  /** The partner's quote. Partners without an approved quote yet are not shown. */
  quote?: string;
  /** Who said it; without a photo the partner's logo stands in. */
  person?: { name: string; role?: string; photo?: ImageAsset };
}

export interface PartnerStoriesContent {
  index: string;
  label: string;
  heading: string;
  stories: PartnerStory[];
}

export interface PastPartnersContent {
  index: string;
  label: string;
  heading: string;
  partners: { name: string; logo: ImageAsset }[];
}

export interface InquiryContent {
  index: string;
  label: string;
  heading: string;
  intro: string;
  /** "[X]" stays a marked placeholder until the response time is confirmed. */
  successMessage: string;
  errorMessage: string;
  unavailableMessage: string;
  submitLabel: string;
}

export interface PartnersPageContent {
  seo: SeoContent;
  /** Label of every "Book a call" button. */
  bookCallLabel: string;
  hero: PartnersHeroContent;
  audience: PartnersAudienceContent;
  why: PartnersWhyContent;
  benefits: PartnersBenefitsContent;
  ways: PartnersWaysContent;
  founder: FounderContent;
  stories: PartnerStoriesContent;
  pastPartners: PastPartnersContent;
  inquiry: InquiryContent;
}

// ─── About page ───────────────────────────────────────────────────────────────
//
// Structure and copy follow the About brief (sections 1 to 7, in order). Where the brief asks
// for a photo or text that has not been supplied, the model allows it to be missing and the
// component renders a marked, restrained slot instead of a stand-in.

export interface AboutHeroContent {
  label: string;
  headline: Headline;
  lead: string;
  image: ImageAsset;
  caption: string;
}

/** A captioned story picture. Without `image` it renders as a neutral placeholder frame. */
export interface AboutStoryPhoto {
  caption: string;
  image?: ImageAsset;
}

export interface AboutStoryBeat {
  /** Small mono marker above the paragraph, with a filled dot on the rail. */
  marker?: string;
  /** Sentences of one paragraph, read as continuous prose. [Bracketed] text shows as a slot. */
  lines: string[];
  /** Set the paragraph apart as the turning point (pull-quote style). */
  turn?: boolean;
  /** A row of figures shown above the paragraph ("10+" Events). Numbers count up on entry. */
  stats?: { value: string; label: string }[];
}

export interface AboutStoryContent {
  index: string;
  label: string;
  heading: string;
  /** The story, one stop on the rail per paragraph. The first is set larger as the opener. */
  beats: AboutStoryBeat[];
  /** Sign-off at the end of the story: "Name, Role". */
  signOff: string;
  photos: [AboutStoryPhoto, AboutStoryPhoto];
}

export interface AboutBelief {
  title: string;
  text: string;
  image?: ImageAsset;
}

export interface AboutBeliefsContent {
  index: string;
  label: string;
  heading: string;
  beliefs: AboutBelief[];
}

export interface AboutDifferentContent {
  index: string;
  label: string;
  heading: string;
  points: string[];
  closing: Headline;
  images: [ImageAsset, ImageAsset];
}

/** A value: one short word and one sentence. Bracketed text renders as a marked placeholder. */
export interface AboutValue {
  word: string;
  text: string;
}

export interface AboutValuesContent {
  index: string;
  label: string;
  heading: string;
  values: AboutValue[];
}

export interface AboutCity {
  name: string;
  /** Coordinates, shown as a quiet geographic detail. */
  coords: string;
}

export interface AboutNextContent {
  index: string;
  label: string;
  heading: string;
  lines: string[];
  listLabel: string;
  cities: AboutCity[];
}

export interface AboutCtaContent {
  heading: string;
  primaryCta: Link;
  secondaryCta: Link;
  image: ImageAsset;
  caption: string;
}

export interface AboutPageContent {
  seo: SeoContent;
  hero: AboutHeroContent;
  story: AboutStoryContent;
  beliefs: AboutBeliefsContent;
  different: AboutDifferentContent;
  values: AboutValuesContent;
  next: AboutNextContent;
  cta: AboutCtaContent;
}

// ─── Events page ──────────────────────────────────────────────────────────────
//
// Structure and copy follow the Events brief, in order. Text in [brackets] is a placeholder
// from the brief (e.g. the first Sidequest's date) and renders as a marked slot.

export interface EventsHeroContent {
  label: string;
  headline: Headline;
  lead: string;
  /** Scrolls to the calendar section on this page. */
  primaryCta: Link;
  /** Editorial strip of three or four photos, in reading order. */
  photos: ImageAsset[];
}

export interface EventsFifteenContent {
  index: string;
  label: string;
  heading: string;
  statement: string;
  text: string;
  /** Short qualifier, e.g. "By application." */
  detail: string;
  /** Application link; an empty href renders the button as not live yet. */
  cta: Link;
  /** Leads to the dinner's own page. */
  more: Link;
  image: ImageAsset;
  /** A small second photo set against the main one. */
  inset: ImageAsset;
  caption: string;
}

/** Where an event series looks for its next date on the Luma calendar. */
export interface NextUpRule {
  /** Ticket label, e.g. "Next up". */
  label: string;
  /** Case-insensitive pattern matched against Luma event titles, e.g. "side ?quests?". */
  match: string;
}

export interface EventsIntroContent {
  index: string;
  label: string;
  heading: string;
  text: string;
  /** How we run every event, one short point each. */
  principles: { title: string; text: string }[];
}

export interface EventsSidequestsContent {
  index: string;
  label: string;
  heading: string;
  statement: string;
  text: string;
  /** The kinds of things a Sidequest can be; the last stays open-ended. */
  ideas: string[];
  /** Next date, read from the Luma calendar; "To be announced soon." until one is listed. */
  next: NextUpRule;
  image: ImageAsset;
  inset: ImageAsset;
}

export interface EventsWorkshopsContent {
  index: string;
  label: string;
  heading: string;
  statement: string;
  text: string;
  /** Short facts about the format, set as a ruled row of tags. */
  facts: string[];
  /** Next date, read from the Luma calendar; "To be announced soon." until one is listed. */
  next: NextUpRule;
  image: ImageAsset;
  caption: string;
}

export interface EventsAfterFiveContent {
  index: string;
  label: string;
  heading: string;
  statement: string;
  text: string;
  /** Next date, read from the Luma calendar; "To be announced soon." until one is listed. */
  next: NextUpRule;
  image: ImageAsset;
  /** A small second photo set against the main one. */
  inset: ImageAsset;
}

export interface EventsPageContent {
  intro: EventsIntroContent;
  seo: SeoContent;
  hero: EventsHeroContent;
  fifteen: EventsFifteenContent;
  sidequests: EventsSidequestsContent;
  workshops: EventsWorkshopsContent;
  afterFive: EventsAfterFiveContent;
  calendar: CalendarContent;
  faq: FaqContent;
}

export interface FaqItem {
  question: string;
  /** Plain text: shown on the page and given to search engines as is. */
  answer: string;
}

export interface FaqContent {
  heading: string;
  items: FaqItem[];
  cta: Link;
}

// ─── The Fifteen (/events/the-fifteen) ────────────────────────────────────────

export interface FifteenHeroContent {
  heading: string;
  lead: string;
  cta: Link;
  image: ImageAsset;
  /** The plain facts: seats, who it is for, price, place. */
  facts: { label: string; text: string }[];
  /** Next dinner, read from the Luma calendar; nothing is shown until one is listed. */
  next: NextUpRule;
}

export interface FifteenNightContent {
  heading: string;
  text: string;
  points: { title: string; text: string }[];
}

export interface FifteenSeatContent {
  heading: string;
  steps: { title: string; text: string }[];
  cta: Link;
}

export interface FifteenPageContent {
  seo: SeoContent;
  hero: FifteenHeroContent;
  night: FifteenNightContent;
  seat: FifteenSeatContent;
  faq: FaqContent;
}

// ─── Invite page ──────────────────────────────────────────────────────────────
//
// The "Request an invite" page: a short pitch with the three steps on one side, the
// qualifying form on the other. The questions themselves live in features/invite/schema.ts.

export interface InviteStep {
  title: string;
  text: string;
}

export interface InvitePageContent {
  seo: SeoContent;
  label: string;
  headline: Headline;
  lead: string;
  steps: InviteStep[];
  /** Privacy line under the steps. */
  note: string;
  form: {
    submitLabel: string;
    successTitle: string;
    successText: string;
    errorMessage: string;
    unavailableMessage: string;
    /** Replaces the matching texts when the form is opened from "Apply to speak". */
    speaker: {
      title: string;
      lead: string;
      question: string;
      submitLabel: string;
      successTitle: string;
      successText: string;
    };
    /** Offered after a request is sent. */
    next: { newsletterTitle: string; whatsappLabel: string };
  };
}

// ─── Podcast page ─────────────────────────────────────────────────────────────
//
// Pre-launch today. The show model is complete so the page can grow into a full podcast site:
// every field is optional, and a section whose data is missing does not render at all (no
// empty states, no stand-in hosts, guests, dates or episodes).

/** A host or guest. Only real, confirmed people. */
export interface PodcastPerson {
  name: string;
  /** e.g. "Founder, Mint Ave". */
  role?: string;
  photo?: ImageAsset;
  link?: Link;
}

/** Listening platforms. Empty or missing URLs are hidden. */
export interface PodcastPlatformLinks {
  spotify?: string;
  apple?: string;
  youtube?: string;
}

export interface PodcastEpisode {
  /** Stable id, also used as the in-page anchor. */
  slug: string;
  number?: number;
  title: string;
  summary?: string;
  /** ISO date, e.g. "2027-02-03". */
  publishedAt?: string;
  /** Human duration, e.g. "48 min". */
  duration?: string;
  artwork?: ImageAsset;
  guests?: PodcastPerson[];
  links: PodcastPlatformLinks;
}

export interface PodcastShow {
  title?: string;
  description?: string;
  hosts: PodcastPerson[];
  /** ISO date. Shown as a plain date once confirmed; never as a countdown. */
  launchDate?: string;
  artwork?: ImageAsset;
  platforms: PodcastPlatformLinks;
}

export interface PodcastHeroContent {
  /** Small line above the headline, after the show title. */
  label: string;
  /** Production status chip, e.g. "In production". */
  status: string;
  /** Visual headline, two words on two lines. Repeated O's are set as a fading echo. */
  headline: string;
  /** Accessible text of the headline. */
  headlineText: string;
  subline: string;
  /** Used while `show.description` is empty. */
  lead: string;
  cta: Link;
  image: ImageAsset;
  inset: ImageAsset;
}

export interface PodcastStudioContent {
  index: string;
  label: string;
  /** Filled in word by word on scroll. */
  statement: string;
  text: string;
  images: [ImageAsset, ImageAsset];
  captions: [string, string];
  /** The scroll-tuned dial. */
  dial: { start: string; end: string };
}

export interface PodcastEpisodesContent {
  index: string;
  label: string;
  heading: string;
  /** Slug of the episode to feature; the newest one otherwise. */
  featured?: string;
  listenLabel: string;
}

export interface PodcastNotifyContent {
  heading: string;
  text: string;
  placeholder: string;
  submitLabel: string;
  submittingLabel: string;
  successMessage: string;
  errorMessage: string;
  /** Shown when no sign-up destination is configured on the server. */
  unavailableMessage: string;
  privacyNote: string;
  followLabel: string;
  /** Verified profiles only. */
  follow: Link[];
  listenLabel: string;
}

export interface PodcastPageContent {
  seo: SeoContent;
  show: PodcastShow;
  episodes: PodcastEpisode[];
  hero: PodcastHeroContent;
  studio: PodcastStudioContent;
  episodesSection: PodcastEpisodesContent;
  notify: PodcastNotifyContent;
}
