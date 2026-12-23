/**
 * Static content source for the Elite Entrepreneurs site, typed against ./types.
 *
 * Homepage copy and structure follow the "EE Website: Page-by-Page Brief" (Home) word for
 * word. Text in [brackets] is a placeholder from the brief and renders as a marked slot.
 *
 * Photography: /assets/ee/event, /speakers and /attendees are Elite's own images. /assets/ee/stock
 * holds licence-free stand-ins from Unsplash (see README › Content & assets): replace them with
 * real event photography, keeping file names or updating the paths in `STOCK` below.
 *
 * REPLACEMENT POINTS:
 *  - `LINKS.youtube`: the YouTube channel URL (empty means "not live yet": the button renders
 *    disabled). `LINKS.lumaEmbed` is the public Luma calendar.
 *  - `ROUTES`: the Events, Partners and About pages from the brief.
 *  - `aboutPage.story.photos`: an early EE event and the last summit.
 *  - `aboutPage.values.values`: the four values (not supplied yet).
 *  - `testimonials.items`: quotes, last names and companies are still to come.
 *  - `eventsPage.sidequests.next`: the date of Founders Padel ("[date]").
 *  - `eventsPage.workshops` / `eventsPage.afterFive`: draft copy; the next topic, date and venue.
 *  - The Fifteen's "Apply" link: NEXT_PUBLIC_FIFTEEN_APPLY_URL (see config/site.ts).
 *  - `PODCAST_SHOW` / `PODCAST_EPISODES`: the podcast's description, hosts, launch date,
 *    artwork, platform links and episodes. Everything left empty stays off the page.
 */
import { siteConfig } from '@/config/site';
import { LEGAL_IS_DRAFT } from '@/features/legal/content';
import type { ContentProvider } from './provider';
import type {
  AboutPageContent,
  EventsPageContent,
  FifteenPageContent,
  HomePageContent,
  ImageAsset,
  InvitePageContent,
  InviteStep,
  PartnersPageContent,
  PodcastEpisode,
  PodcastPageContent,
  PodcastShow,
  SiteSettings,
} from './types';

const EE = '/assets/ee';

const img = (file: string, alt: string, width: number, height: number, focus?: string): ImageAsset => ({
  src: `${EE}/${file}`,
  alt,
  width,
  height,
  ...(focus ? { focus } : {}),
});

// Nav links to homepage sections use bare anchors (rewritten to "/#…" on other pages by
// lib/site-links.ts).
const CONTACT_EMAIL = 'pb@mintaveinc.com';
/** The EE calendar (luma.com/eliteentrepreneur is the past September 2025 summit). */
const LUMA = 'https://luma.com/eetoronto';
const EE_INSTAGRAM = 'https://www.instagram.com/eliteentrepreneurs.ca/';
const FOUNDER_INSTAGRAM = 'https://www.instagram.com/lifeofsplash/';
const FOUNDER_LINKEDIN = 'https://www.linkedin.com/in/parikchhit-basnet/';

/** Pages from the brief. */
const ROUTES = {
  events: '/events',
  fifteen: '/events/the-fifteen',
  partners: '/partners',
  about: '/about',
  podcast: '/podcast',
  invite: '/invite',
  privacy: '/privacy',
  terms: '/terms',
} as const;

const LINKS = {
  lumaCalendarId: 'cal-cZXdkI64HNrkwmv',
  lumaEmbed: 'https://luma.com/embed/calendar/cal-cZXdkI64HNrkwmv/events?lt=light',
  /** [link] in the brief: not published yet. */
  youtube: '',
} as const;

/** Social preview image (metadata only; on-page pictures are placeholders). */
const OG_IMAGE = img(
  'event/summit-room.jpg',
  'Attendees seated at round tables in a Toronto ballroom, watching the stage at an Elite Entrepreneurs summit',
  1200,
  450,
);

const stock = (file: string, alt: string, width: number, height: number, focus?: string) =>
  img(`stock/${file}.jpg`, alt, width, height, focus);

/** Stand-in photography (Unsplash). Replace with Elite's own event photos. */
const STOCK = {
  crowd: img(
    'event/mixer-rooftop-crowd.jpg',
    'A packed rooftop patio under draped canopies at an Elite Entrepreneurs mixer',
    2000,
    1333,
    '50% 40%',
  ),
  toast: img(
    'event/boat-night-guests-skyline.jpg',
    'Three guests with drinks on deck at night, the Toronto skyline and CN Tower behind them',
    2000,
    1294,
  ),
  dinnerTable: img(
    'event/mixer-lounge-seating.jpg',
    'Guests seated around low tables under draped canopies and flowers at an Elite Entrepreneurs mixer',
    2000,
    1333,
  ),
  dinnerLaughing: img(
    'event/mixer-guests-laughing.jpg',
    'A group of women laughing and talking together at an Elite Entrepreneurs mixer',
    2000,
    1333,
    '45% 40%',
  ),
  dinnerTalk: img(
    'event/mixer-two-guests-talking.jpg',
    'Two attendees talking over drinks at an Elite Entrepreneurs mixer',
    2000,
    1333,
  ),
  dinnerEvent: img(
    'event/boat-night-casino-table.jpg',
    'Guests gathered around a casino table during an Elite Entrepreneurs night on the water',
    2000,
    1333,
  ),
  padel: stock('padel', 'Two players on a padel court', 1800, 2700, '50% 35%'),
  mixer: img(
    'event/mixer-conversation.jpg',
    'Three attendees deep in conversation at an Elite Entrepreneurs rooftop mixer',
    2000,
    1125,
  ),
  conversation: img(
    'event/mixer-group-conversation.jpg',
    'Attendees in conversation on the rooftop at an Elite Entrepreneurs mixer',
    2000,
    1325,
  ),
  networking: img(
    'event/summit-reception-networking.jpg',
    'Attendees meeting and talking at the reception of an Elite Entrepreneurs summit',
    2000,
    1330,
  ),
  greeting: img(
    'event/mixer-guests-embrace.jpg',
    'Two guests hugging hello as friends look on at an Elite Entrepreneurs mixer',
    2000,
    1322,
  ),
  summitStage: img(
    'event/summit-ballroom-stage.jpg',
    'A full ballroom of attendees at round tables facing the stage at an Elite Entrepreneurs summit',
    2000,
    1332,
  ),
  speaker: img(
    'event/summit-ballroom-screens.jpg',
    'A speaker at the podium in front of a full ballroom at an Elite Entrepreneurs summit',
    2000,
    1313,
  ),
  podcast: stock('podcast', 'Two people recording a podcast with headphones and microphones', 1800, 1187),
  podcastMic: stock(
    'podcast-mic',
    'A broadcast microphone on a boom arm against a dark background',
    1200,
    1800,
    '50% 62%',
  ),
  podcastStudio: stock(
    'podcast-studio',
    'A condenser microphone in a shock mount in a dimly lit recording studio',
    1600,
    1067,
    '62% 50%',
  ),
  podcastCondenser: stock(
    'podcast-condenser',
    'A studio microphone with a pair of headphones hung on its stand',
    1600,
    1067,
    '78% 40%',
  ),
  podcastHeadphones: stock(
    'podcast-headphones',
    'A pair of brown leather and metal headphones resting on a table',
    1600,
    1067,
    '38% 50%',
  ),
} as const;

/** Elite's own photography. */
const EVENT = {
  backdropTalk: img(
    'event/mixer-guests-backdrop.jpg',
    'Four attendees smiling in front of the Elite Entrepreneurs backdrop at a rooftop mixer',
    2000,
    1351,
    '50% 45%',
  ),
  networking: img(
    'event/summit-expo-networking.jpg',
    'Attendees talking among the partner booths during a break at an Elite Entrepreneurs summit',
    2000,
    1333,
  ),
} as const;

const sponsor = (file: string, name: string, width: number, height: number) => ({
  name,
  logo: img(`sponsors/${file}.png`, name, width, height),
});

/** Summit partner logos (white on transparent; tinted with CSS). */
const SPONSORS = {
  amex: sponsor('american-express', 'American Express', 520, 168),
  omnisend: sponsor('omnisend', 'Omnisend', 520, 70),
  highlevel: sponsor('highlevel', 'HighLevel', 511, 115),
  commas: sponsor('commas', 'Commas', 520, 108),
  creo: sponsor('creo', 'Creo Social', 282, 79),
  arcady: sponsor('arcady', 'Arcady Media', 520, 150),
  mintAve: sponsor('mint-ave', 'Mint Ave', 520, 103),
  scalingWebinars: sponsor('scaling-webinars', 'Scaling With Webinars', 446, 152),
} as const;

// ─── Site settings ───────────────────────────────────────────────────────────

const siteSettings: SiteSettings = {
  organization: {
    description:
      'Invite-only, in-person events for founders and operators in Toronto: dinners, mixers, workshops and a flagship summit.',
    founder: { name: 'Parikchhit “Splash” Basnet', sameAs: [FOUNDER_LINKEDIN] },
    sameAs: [EE_INSTAGRAM, LUMA],
  },
  brand: {
    name: 'Elite Entrepreneurs',
    shortName: 'Elite',
    tagline: 'Good people. Meaningful conversations. Better business.',
    mark: img('brand/logo-white.png', 'Elite Entrepreneurs', 484, 515),
  },
  navigation: {
    primary: [
      { label: 'Events', href: ROUTES.events },
      { label: 'Partners', href: ROUTES.partners },
      { label: 'About', href: ROUTES.about },
      { label: 'Podcast', href: ROUTES.podcast },
    ],
    cta: { label: 'Request an Invite', href: ROUTES.invite },
  },
  contact: {
    email: CONTACT_EMAIL,
    location: 'Toronto, Ontario, Canada',
  },
  footer: {
    description:
      'Summits, roundtables and private dinners that bring founders, operators and business owners into the same room. Based in Toronto.',
    columns: [
      {
        title: 'Explore',
        links: [
          { label: 'Events', href: ROUTES.events },
          { label: 'Partners', href: ROUTES.partners },
          { label: 'About', href: ROUTES.about },
          { label: 'Podcast', href: ROUTES.podcast },
          { label: 'Request an invite', href: ROUTES.invite },
          { label: 'Newsletter', href: '/#newsletter' },
        ],
      },
      {
        title: 'Follow',
        links: [
          { label: 'Events on Luma', href: LUMA, external: true },
          { label: 'Instagram', href: EE_INSTAGRAM, external: true },
          { label: 'Founder on LinkedIn', href: FOUNDER_LINKEDIN, external: true },
        ],
      },
      {
        title: 'Get involved',
        links: [
          { label: 'Apply to speak', href: `${ROUTES.invite}?for=speaking` },
          { label: 'Partner with us', href: ROUTES.partners },
          { label: 'General enquiries', href: `mailto:${CONTACT_EMAIL}` },
        ],
      },
    ],
    // Hidden until the policy text is approved (features/legal/content.ts).
    legal: LEGAL_IS_DRAFT
      ? []
      : [
          { label: 'Privacy', href: ROUTES.privacy },
          { label: 'Terms', href: ROUTES.terms },
        ],
    copyright: `© ${new Date().getFullYear()} Elite Entrepreneurs. All rights reserved.`,
    credit: { label: 'Site by Aixora Web', href: 'https://www.aixoraweb.com/', external: true },
  },
  newsletter: {
    placeholder: 'you@company.com',
    submitLabel: 'Subscribe',
    successMessage: 'You’re on the list. We’ll be in touch.',
    confirmMessage: 'Almost there. Check your inbox to confirm.',
    unavailableMessage: 'Newsletter sign-ups are not open just yet. Please check back soon.',
    errorMessage: 'Something went wrong. Please try again.',
    invalidEmailMessage: 'Please enter a valid email address.',
  },
};

// ─── Homepage ─────────────────────────────────────────────────────────────────

/** How an invite works: shown on the homepage and on /invite. */
const INVITE_STEPS: InviteStep[] = [
  { title: 'You tell us about you.', text: 'Your business and who you want to be around.' },
  { title: 'We read it ourselves.', text: 'Every request is reviewed by our team, not a filter.' },
  { title: 'You get the invite.', text: 'When there’s a room that fits, you hear from us first.' },
];

const homePage: HomePageContent = {
  seo: {
    title: 'Elite Entrepreneurs | Invite-only events for founders in Toronto',
    description:
      'Dinners, mixers, workshops and a flagship summit for founders and operators in Toronto. Request an invite.',
    path: '/',
    ogImage: OG_IMAGE,
  },

  hero: {
    headline: { text: 'Invite-only events for founders', accent: 'worth knowing.' },
    lead: 'Dinners, mixers, workshops and a flagship summit in Toronto. Tell us about you, and we’ll invite you to the events that fit.',
    primaryCta: { label: 'Request an Invite', href: ROUTES.invite },
    secondaryCta: { label: 'See what’s coming up', href: '#events' },
    image: STOCK.crowd,
    inset: STOCK.toast,
    caption: 'An Elite Entrepreneurs rooftop mixer, Toronto',
  },

  proof: {
    label: 'Businesses in the room',
    logos: [
      SPONSORS.amex,
      SPONSORS.omnisend,
      SPONSORS.highlevel,
      SPONSORS.commas,
      SPONSORS.creo,
      SPONSORS.arcady,
      SPONSORS.mintAve,
      SPONSORS.scalingWebinars,
    ],
  },

  why: {
    index: '01',
    label: 'Why we exist',
    heading: { text: 'Most business events are a', accent: 'waste of a night.' },
    lines: [
      'In 2016, I walked into an event hosted by Brandon Carter.',
      'That night introduced me to entrepreneurship and changed the direction of my life.',
    ],
    emphasis: 'So I started hosting events with one rule: the right people, or no event.',
    body: 'Name tags, panels and pitches from people you’ll never see again. We build the opposite: the right people, in the right rooms, doing fun things together.',
    closing: 'Building a business can be lonely. It doesn’t have to be.',
    cta: { label: 'Our story', href: ROUTES.about },
    images: [STOCK.dinnerLaughing, STOCK.conversation],
  },

  story: {
    heading: { text: 'Most business events are a', accent: 'waste of a night.' },
    paragraphs: [
      'In 2016, I walked into an event hosted by Brandon Carter. That night introduced me to entrepreneurship and changed the direction of my life.',
      'So I started hosting events with one rule: the right people, or no event.',
    ],
    author: {
      name: 'Splash, founder',
      photo: img(
        'speakers/parikchhit-basnet.jpg',
        'Portrait of Parikchhit “Splash” Basnet, founder of Elite Entrepreneurs',
        1080,
        1350,
        '50% 30%',
      ),
    },
    cta: { label: 'Our story', href: ROUTES.about },
  },

  waysIn: {
    heading: 'What you’ll be invited to.',
    tiles: [
      {
        name: 'The Fifteen',
        text: 'Fifteen people, one table, one long dinner. By application.',
        href: ROUTES.fifteen,
        image: stock(
          'dinner-table',
          'A long candlelit dinner table set for the guests of an Elite Entrepreneurs Fifteen',
          1800,
          1200,
          '50% 62%',
        ),
      },
      {
        name: 'Sidequests',
        text: 'Padel and other things to do together, instead of another panel.',
        href: `${ROUTES.events}#sidequests`,
        image: { ...STOCK.padel, focus: '50% 40%' },
      },
      {
        name: 'The Summit',
        text: 'Our flagship event. 300+ people at the last one.',
        href: ROUTES.events,
        image: STOCK.summitStage,
      },
      {
        name: 'Founders After Five',
        text: 'An evening mixer for founders.',
        href: `${ROUTES.events}#founders-after-five`,
        image: STOCK.toast,
      },
      {
        name: 'Workshops',
        text: 'Hands-on sessions led by operators who have done it.',
        href: `${ROUTES.events}#workshops`,
        image: { ...STOCK.speaker, focus: '45% 50%' },
      },
    ],
  },

  audience: {
    heading: 'Who you’ll meet.',
    lead: 'Founders running 7 to 9 figure businesses, and the people building alongside them.',
    groups: [
      { icon: 'store', title: 'E-commerce founders', text: 'Brands doing seven and eight figures a year.' },
      { icon: 'agency', title: 'Agency owners', text: 'Email, paid and creative agencies.' },
      { icon: 'operator', title: 'Marketers and operators', text: 'The people who run the budgets.' },
      { icon: 'tech', title: 'SaaS and tech founders', text: 'Building products for online businesses.' },
      { icon: 'investor', title: 'Investors', text: 'Angels and funds who back the founders in the room.' },
      { icon: 'creator', title: 'Creators', text: 'People with real audiences who build brands.' },
    ],
    notFor: 'Not for people who show up to pitch, lead with ego or only come to take.',
  },

  ecosystem: {
    index: '03',
    label: 'The ecosystem',
    heading: 'The program',
    items: [
      {
        name: 'The Fifteen',
        text: 'One table, fifteen people, one long dinner. Once a month, by application.',
        href: ROUTES.fifteen,
        image: stock(
          'dinner-table',
          'A long candlelit dinner table set for the guests of an Elite Entrepreneurs Fifteen',
          1800,
          1200,
          '50% 62%',
        ),
      },
      {
        name: 'Sidequests',
        text: 'Something different every month. Padel, workshops, the stuff no one else plans.',
        href: `${ROUTES.events}#sidequests`,
        image: { ...STOCK.padel, focus: '50% 64%' },
      },
      {
        name: 'Workshops',
        text: 'Small, hands-on sessions led by operators who have done the thing.',
        href: `${ROUTES.events}#workshops`,
        image: { ...STOCK.speaker, focus: '45% 50%' },
      },
      {
        name: '[Mixer name: AI] and [Mixer name: Commerce]',
        text: 'Open nights for people building in AI and e-commerce.',
        href: `${ROUTES.events}#mixers`,
        image: STOCK.mixer,
      },
      {
        name: 'The Summit',
        text: 'Our flagship. 300+ last time.',
        href: `${ROUTES.events}#summit`,
        image: STOCK.summitStage,
      },
      {
        name: 'Keeping It Real',
        text: 'The podcast.',
        status: 'Coming soon',
        image: STOCK.podcast,
      },
      {
        name: 'The Community',
        status: 'Coming soon',
        image: STOCK.greeting,
      },
    ],
  },

  calendar: {
    index: '03',
    heading: 'Coming up.',
    calendarId: LINKS.lumaCalendarId,
    embedUrl: LINKS.lumaEmbed,
    link: { label: 'View on Luma', href: LUMA, external: true },
    ask: {
      text: 'Nothing that fits? Request an invite and we’ll reach out when there’s an event for you.',
      cta: { label: 'Request an Invite', href: ROUTES.invite },
    },
  },

  gallery: {
    index: '04',
    heading: 'What it feels like.',
    video: { src: `${EE}/video/hero.mp4`, poster: STOCK.speaker, playLabel: 'Play the recap video' },
    photos: [
      STOCK.dinnerEvent,
      EVENT.backdropTalk,
      STOCK.networking,
      STOCK.toast,
      STOCK.dinnerTalk,
      STOCK.mixer,
      EVENT.networking,
      STOCK.dinnerTable,
    ],
    title: { text: 'What it feels', accent: 'like.' },
    intro: 'The people, the rooms and the nights, from our own events.',
    videoCaption: 'The recap',
    prints: [
      { image: STOCK.dinnerEvent, caption: 'A night on the water' },
      { image: STOCK.mixer, caption: 'Rooftop mixer' },
      { image: STOCK.networking, caption: 'The Summit reception' },
      { image: STOCK.toast, caption: 'On deck, Toronto' },
      { image: EVENT.networking, caption: 'Between the booths at the Summit' },
    ],
  },

  testimonials: {
    index: '05',
    heading: 'From people who’ve been.',
    cta: { label: 'Request an Invite', href: ROUTES.invite },
    // Quotes supplied Nov 30 and Dec 7, 2026. Wiz of Ecom (Mogul Media) is on hold.
    // Order set by Splash: Eddie, Max, Brandon, then the rest.
    items: [
      {
        quote:
          'Getting hundreds of high-agency people into one room sounds easy. It isn’t. Splash does it consistently, and his events are actually fun. He knows what makes a room worth being in. That’s why we brought him to Dubai to speak about events at Agency Founders.',
        name: 'Eddie Maalouf',
        company: 'Bad Marketing',
        photo: img('speakers/eddie-malouf.jpg', 'Portrait of Eddie Maalouf', 447, 447, '50% 30%'),
      },
      {
        quote:
          'The Elite Entrepreneur Summit was a fantastic mix of people who are already crushing it and people who clearly have a very bright future ahead of them in business. The group, the venue, the content, the presentations and the meetups all balanced each other perfectly. I had a great time, made some great connections, and I definitely recommend it to anybody.',
        name: 'Max Sturtevant',
        company: 'Well Copy Email',
        photo: img('speakers/max-sturtevant.jpg', 'Portrait of Max Sturtevant', 1080, 1350, '50% 30%'),
      },
      {
        quote:
          'I speak at many events every year. Elite Entrepreneurs Summit was one of the best experiences I’ve had, both as a speaker and as an attendee. Even though I came to speak, I left having learned a great deal. That’s a reflection of the quality of people in the room.',
        name: 'Brandon Carter',
        company: 'HTT',
        photo: img('speakers/brandon-carter.jpg', 'Portrait of Brandon Carter', 1080, 1350, '50% 30%'),
      },
      {
        quote:
          'This room is always filled with great entrepreneurs. It’s one of the few events where the audience is actually present and engaged. I’ve met partners and hired people I connected with in the room.',
        name: 'Tarun Kamath',
        company: 'Arcady',
        photo: img('speakers/tarun-kamath.jpg', 'Portrait of Tarun Kamath', 1080, 1350, '50% 30%'),
      },
      {
        quote:
          'I’ve been a speaker, sponsor and attendee, and at every level it’s been valuable for me and my company. Some of our biggest partners have come through introductions made at Splash’s events. I’m always impressed by Splash and the room he brings together.',
        name: 'Dylan Blyuss',
        company: 'Publish Experts',
        photo: img('attendees/dylan.jpg', 'Portrait of Dylan Blyuss', 400, 400, '50% 30%'),
      },
      {
        quote:
          'I’ve been to every Elite Entrepreneurs event so far, and each one has delivered, both in topics and the quality of people in the room.',
        name: 'Umar S.',
        company: 'Nest Marketing',
        photo: img('attendees/umar.jpg', 'Portrait of Umar S.', 400, 400, '50% 30%'),
      },
    ],
  },

  podcast: {
    label: 'Podcast',
    heading: 'Keeping It Real.',
    text: 'Conversations with entrepreneurs. New episodes soon on YouTube.',
    cta: { label: 'Subscribe on YouTube', href: LINKS.youtube, external: true },
    image: STOCK.podcast,
  },

  closing: {
    heading: 'Get invited to the next one.',
    lead: 'It takes about two minutes.',
    cta: { label: 'Request an Invite', href: ROUTES.invite },
    steps: INVITE_STEPS,
  },

  partnerBand: {
    heading: 'Put your brand in the rooms where business actually happens.',
    cta: { label: 'Partner with us', href: ROUTES.partners },
    image: STOCK.dinnerEvent,
  },

  newsletter: {
    label: 'Splash’s Scripts',
    heading: 'Join our newsletter.',
    text: 'We’ll send you one email a week.',
    submitLabel: 'Join the list',
  },
};

// ─── Partners ─────────────────────────────────────────────────────────────────
//
// Copy updated from the Nov 30 notes. Partner testimonials: add `quote` and `person` to an
// entry in `stories.stories` and it appears; entries without a quote are not shown.

const partnersPage: PartnersPageContent = {
  seo: {
    title: 'Partner with Elite Entrepreneurs',
    description:
      'Years of showing up built real trust with founders, operators and decision makers. Partners get the rooms, the content, the podcast and the relationships.',
    path: '/partners',
    ogImage: OG_IMAGE,
  },

  bookCallLabel: 'Book a call',

  hero: {
    label: 'Partnerships',
    headline: { text: 'Partner with the network', accent: 'founders trust.' },
    lead: 'Years of showing up built real trust with founders, operators and decision makers. Partners get the rooms, the content, the podcast and the relationships.',
    image: STOCK.conversation,
    inset: img(
      'event/summit-partner-booth.jpg',
      'Attendees talking with a partner at their booth during an Elite Entrepreneurs summit',
      2000,
      1295,
    ),
    insetCaption: 'Photographed on site at an Elite Entrepreneurs summit',
    facts: [
      { value: '10+', label: 'Events' },
      { value: '1,000+', label: 'Attendees' },
      { value: '300+', label: 'At the last summit' },
    ],
  },

  audience: {
    index: '01',
    label: 'Who’s in the room',
    heading: 'Who’s in the room.',
    lead: 'Owners and decision makers. The people who choose the tools, the agencies and the partners their businesses run on.',
    items: [
      {
        title: 'E-commerce founders',
        text: 'Brands doing seven and eight figures a year, looking for their next growth lever.',
      },
      {
        title: 'Agency owners',
        text: 'Email, paid and creative agencies that pick the tools their clients use.',
      },
      { title: 'Marketers and operators', text: 'The people who run the budgets and sign off on spend.' },
      { title: 'SaaS and tech founders', text: 'Builders making products for this exact audience.' },
      { title: 'Investors', text: 'Angels and funds who back the founders in the room.' },
      { title: 'Creators', text: 'Creators with real audiences who build and promote brands.' },
    ],
    highlight: 'Founders running 7 to 9 figure businesses.',
    image: OG_IMAGE,
    caption: 'An Elite Entrepreneurs summit, Toronto',
  },

  why: {
    index: '02',
    label: 'Why brands partner with EE',
    heading: 'Business moves faster when people trust each other.',
    lines: ['There’s so much noise out there.', 'Everything feels forced.'],
    body: 'The real way to grow is through relationships. We curate the rooms where those relationships happen, and put your brand inside them.',
    benefits: [
      { title: 'Your online brand shows up in person.' },
      { title: 'We make the content.', text: 'Photos and video from every activation.' },
      { title: 'We play long term.', text: 'We only take on partners where it’s a win for both sides.' },
    ],
    images: [STOCK.dinnerTalk, EVENT.backdropTalk],
  },

  benefits: {
    index: '03',
    label: 'What partners get',
    heading: 'More than a logo on a banner.',
    lead: 'Partners get time, trust and introductions with the people they want as customers.',
    items: [
      {
        title: 'Curated introductions',
        text: 'Splash personally introduces you to the founders you want to meet, before the event and on the day.',
      },
      {
        title: 'A room of buyers',
        text: 'Founders, operators and agency owners who control budgets and actively buy tools, services and partners.',
      },
      {
        title: 'Relationships, not just leads',
        text: 'Informal settings where people drop their guard, so conversations turn into clients and long-term partners.',
      },
      {
        title: 'The stage',
        text: 'Speak, host a roundtable or run a workshop, and become the trusted name in your category.',
      },
      {
        title: 'Content made for you',
        text: 'Professional photos, video and recap content featuring your brand that keeps working for months.',
      },
      {
        title: 'Year-round reach',
        text: 'Visibility before, during and after every event across email, social and the EE community, plus post-event attendee data.',
      },
    ],
  },

  ways: {
    index: '04',
    label: 'Ways to work together',
    heading: 'Ways to work together.',
    options: [
      { title: 'Year-round partner', image: STOCK.greeting },
      { title: 'One-time partner on a single event', image: STOCK.summitStage },
      { title: 'Co-host an event with us', image: STOCK.dinnerTable },
      {
        title: 'Hire us to host your event',
        image: img(
          'event/venue-ballroom-crop.jpg',
          'The ballroom of the Omni King Edward hotel in Toronto, an Elite Entrepreneurs venue',
          1400,
          941,
        ),
      },
    ],
  },

  founder: {
    index: '05',
    label: 'Who’s behind it',
    name: 'Splash',
    fullName: 'Parikchhit “Splash” Basnet',
    role: 'Founder, Elite Entrepreneurs',
    portrait: img(
      'speakers/parikchhit-basnet.jpg',
      'Portrait of Parikchhit “Splash” Basnet, founder of Elite Entrepreneurs',
      1080,
      1350,
      '50% 40%',
    ),
    credentials: [
      {
        label: 'Built',
        text: 'Growth Writer, a 1,000+ member email marketing community. Some of the top agencies in the space started there.',
      },
      {
        label: 'Runs',
        text: 'Mint Ave, an email marketing agency for e-commerce brands.',
        logo: SPONSORS.mintAve.logo,
      },
      {
        label: 'Hosts',
        text: 'Elite Entrepreneurs: 10+ events and 1,000+ attendees, with 300+ at the last summit.',
      },
      { label: 'Speaks', text: 'On stages in Dubai, Mexico and at Ecom North.' },
    ],
    links: [
      { label: 'Instagram', href: FOUNDER_INSTAGRAM, external: true },
      { label: 'LinkedIn', href: FOUNDER_LINKEDIN, external: true },
    ],
  },

  stories: {
    index: '06',
    label: 'Partner testimonials',
    heading: 'What partners say.',
    // Partners without an approved quote are kept here but not shown until one is added.
    stories: [
      {
        partner: 'Omnisend',
        logo: SPONSORS.omnisend.logo,
        quote:
          'Elite Entrepreneurs is one of those rare rooms where almost everyone is someone we genuinely want to know: agency owners, email marketers and founders building real businesses. A big part of that is Splash himself. He doesn’t just organize an event. He personally introduces you to the people who matter, and when he vouches for you, people listen. That’s because he’s selective: he only brings in partners he truly believes in, and he cares about everyone in his community succeeding. The first year, we spent a lot of time explaining who Omnisend is. By the second year, people came to our booth already knowing us, and creators from Splash’s community were walking new agencies over to introduce us. That kind of trust, passed from person to person, is worth more to a partnerships team than any booth placement.',
        person: {
          name: 'Adelė Grigūnaitė',
          role: 'Influencer Marketing Team Lead',
          photo: img('partners/adele-grigunaite.jpg', 'Portrait of Adelė Grigūnaitė', 400, 400, '50% 30%'),
        },
      },
      {
        partner: 'Commas',
        logo: SPONSORS.commas.logo,
        quote:
          'One of the best guys to throw and curate events. A room full of the absolute biggest founders, savages out there in the market. The benefit he’s had for Commas has been honestly priceless. The amount of people he sends over that benefit from our payment processing.',
        person: {
          name: 'Skar Z.',
          role: 'Enterprise',
          photo: img('partners/skar-commas.jpg', 'Portrait of Skar Z.', 1024, 1024, '50% 35%'),
        },
      },
      {
        partner: 'CreoSocial',
        logo: { ...SPONSORS.creo.logo, alt: 'CreoSocial' },
        // Drafted from Steven's notes; approved by Steven on Dec 7, 2026.
        quote:
          'Every Elite Entrepreneurs event has paid for itself. We’ve picked up clients and real ROI at every one, and sponsoring and speaking has made Creo a name people trust in the space. On top of that, they’re events you actually want to go to.',
        person: {
          name: 'Steven Baterina',
          photo: img('speakers/steven-baterina.jpg', 'Portrait of Steven Baterina', 1080, 1350, '50% 30%'),
        },
      },
      { partner: 'GoHighLevel', logo: { ...SPONSORS.highlevel.logo, alt: 'GoHighLevel' } },
      { partner: 'American Express', logo: SPONSORS.amex.logo },
    ],
  },

  pastPartners: {
    index: '07',
    label: 'Past partners',
    heading: 'Past partners.',
    partners: [
      SPONSORS.amex,
      SPONSORS.omnisend,
      SPONSORS.highlevel,
      SPONSORS.commas,
      SPONSORS.creo,
      SPONSORS.arcady,
      SPONSORS.mintAve,
      SPONSORS.scalingWebinars,
    ],
  },

  inquiry: {
    index: '08',
    label: 'Partnership inquiry',
    heading: 'Start the conversation.',
    intro: 'Tell us what you want to achieve. A few details help us come to the first call prepared.',
    successMessage: 'Thanks. We’ll be in touch within 24 hours.',
    errorMessage: 'Your inquiry could not be sent. Please try again, or email us directly.',
    unavailableMessage: 'The inquiry form is not accepting submissions right now. Please email us directly.',
    submitLabel: 'Send inquiry',
  },
};

// ─── About ────────────────────────────────────────────────────────────────────
//
// Copy follows the About brief word for word. The four values have not been supplied: they stay
// bracketed placeholders.

const aboutPage: AboutPageContent = {
  seo: {
    title: 'About Elite Entrepreneurs | Business is human.',
    description: 'Authentic relationships drive business. We curate the environments where they get built.',
    path: ROUTES.about,
    ogImage: OG_IMAGE,
  },

  hero: {
    label: 'About Elite Entrepreneurs',
    headline: { text: 'Built in', accent: 'rooms.' },
    lead: 'Everything we’ve built started with the right people in the right room. Now we build those rooms for founders and operators building online.',
    image: img(
      'event/summit-stage-applause.webp',
      'Black-and-white photo of attendees on their feet applauding the speakers on stage at an Elite Entrepreneurs summit',
      1920,
      1080,
      '50% 50%',
    ),
    caption: 'An Elite Entrepreneurs summit, Toronto',
  },

  story: {
    index: '01',
    label: 'How it started',
    heading: 'Most business events are a waste of a night.',
    beats: [
      { lines: ['Most events give you name tags, panels and pitches from people you’ll never see again.'] },
      { lines: ['The one person who could change your year was in the room.', 'You just never met them.'] },
      {
        marker: '2016',
        lines: [
          'In 2016, I walked into an event hosted by Brandon Carter.',
          'That night introduced me to entrepreneurship and changed the direction of my life.',
        ],
      },
      { lines: ['Every big thing I’ve built since started with someone I met in person.'] },
      { lines: ['Relationships drive business. And the best ones are built in the right room.'], turn: true },
      {
        marker: 'Growth Writer',
        lines: [
          'I proved it with Growth Writer.',
          'We built an exclusive community of 1,000+ email marketers. Some of the top agencies in the space came out of it.',
        ],
      },
      { lines: ['The biggest wins never came from the lessons. They came from who people met.'] },
      {
        marker: 'Elite Entrepreneurs',
        lines: ['So I started hosting events with one rule: the right people, or no event.'],
      },
      {
        stats: [
          { value: '10+', label: 'Events' },
          { value: '1,000+', label: 'People' },
          { value: 'Millions', label: 'In deals' },
        ],
        lines: ['Introductions that became clients, partnerships and millions in deals.'],
      },
      {
        lines: [
          'Now we’re building it for every founder and operator who grows through people.',
          'That’s Elite Entrepreneurs.',
        ],
      },
      { lines: ['The one person who changes your year is out there.', 'We’ll make sure you meet them.'], turn: true },
    ],
    signOff: 'Splash, Founder',
    photos: [
      {
        caption: 'An early EE event.',
        image: img(
          'event/mixer-guests-greenery.jpg',
          'Attendees chatting in front of a wall of greenery at an Elite Entrepreneurs event',
          2000,
          1333,
        ),
      },
      {
        caption: 'The last summit.',
        image: img(
          'event/summit-ballroom-speaker.jpg',
          'A speaker at the podium addressing a full ballroom at the last Elite Entrepreneurs summit',
          2000,
          1333,
        ),
      },
    ],
  },

  beliefs: {
    index: '02',
    label: 'What we believe',
    heading: 'What we believe.',
    beliefs: [
      {
        title: 'Relationships drive business.',
        text: 'Most of the deals and partnerships we’ve seen started with people actually knowing each other. Clients convert better after meeting in person than from any ad or cold message.',
      },
      {
        title: 'Shared experiences build real relationships.',
        text: 'At formal networking, people keep their guard up. Over a drink, a game or an activity, you meet the actual person.',
        image: img(
          'event/boat-night-card-table.jpg',
          'Guests playing at a card table during an Elite Entrepreneurs night on the water',
          2000,
          1321,
          '55% 55%',
        ),
      },
      {
        title: 'Business is human to human.',
        text: 'Everything we do starts there.',
      },
    ],
  },

  different: {
    index: '03',
    label: 'How we’re different',
    heading: 'We bring the right people into the right room.',
    points: [
      'We don’t make you sit through speeches all day. People come for people, so we make time for people.',
      'We bring speakers you wouldn’t expect, and sometimes we get very specific and technical.',
      'We build events we’d actually want to go to, because we’ve been to enough bad ones.',
    ],
    closing: { text: 'We build events', accent: 'we’d actually go to.' },
    images: [
      img(
        'event/mixer-conversation-close.jpg',
        'An attendee mid-conversation with two guests at an Elite Entrepreneurs mixer',
        2000,
        1333,
        '45% 50%',
      ),
      img(
        'event/mixer-guest-storytelling.jpg',
        'A guest telling a story to a laughing crowd at an Elite Entrepreneurs rooftop mixer',
        2000,
        1321,
        '62% 45%',
      ),
    ],
  },

  values: {
    index: '04',
    label: 'Values',
    heading: 'Values.',
    values: [
      { word: '[Value]', text: '[One supporting sentence to come.]' },
      { word: '[Value]', text: '[One supporting sentence to come.]' },
      { word: '[Value]', text: '[One supporting sentence to come.]' },
      { word: '[Value]', text: '[One supporting sentence to come.]' },
    ],
  },

  next: {
    index: '05',
    label: 'Where we’re going',
    heading: 'Where we’re going.',
    lines: ['More events no one has seen before.', 'Higher-level rooms in new cities.'],
    listLabel: 'Next rooms',
    cities: [
      { name: 'Miami', coords: '25.76° N, 80.19° W' },
      { name: 'New York', coords: '40.71° N, 74.01° W' },
      { name: 'San Francisco', coords: '37.77° N, 122.42° W' },
      { name: 'LA', coords: '34.05° N, 118.24° W' },
      { name: 'Cape Town', coords: '33.92° S, 18.42° E' },
      { name: 'Dubai', coords: '25.20° N, 55.27° E' },
    ],
  },

  cta: {
    heading: 'The best way to understand EE is to be in the room.',
    // Same targets as the site navigation: the homepage calendar and the Partners page.
    primaryCta: { label: 'See what’s coming up', href: '/#events' },
    secondaryCta: { label: 'Partner with us', href: ROUTES.partners },
    image: STOCK.dinnerLaughing,
    caption: 'An Elite Entrepreneurs mixer',
  },
};

// ─── Events ───────────────────────────────────────────────────────────────────
//
// Copy follows the Events brief word for word. The hero strip mixes Elite's own summit photos
// with the dinner stand-ins already used on the homepage.

/** Until The Fifteen has its own application form, the button leads to the invite request. */
const FIFTEEN_CTA = siteConfig.fifteenApplyUrl
  ? { label: 'Apply', href: siteConfig.fifteenApplyUrl, external: true }
  : { label: 'Request an invite', href: ROUTES.invite };

const eventsPage: EventsPageContent = {
  seo: {
    title: 'Events | Elite Entrepreneurs',
    description: 'We host the events people actually want to go to. And keep coming back to.',
    path: ROUTES.events,
    ogImage: OG_IMAGE,
  },

  hero: {
    label: 'Events',
    headline: { text: 'We host the events people actually want to', accent: 'go to.' },
    lead: 'And keep coming back to.',
    primaryCta: { label: 'See the calendar', href: '#calendar' },
    photos: [
      STOCK.toast,
      img(
        'event/mixer-group-chat.jpg',
        'A group of attendees deep in conversation at an Elite Entrepreneurs rooftop mixer',
        2000,
        1125,
      ),
      { ...STOCK.dinnerLaughing, focus: '45% 45%' },
      EVENT.networking,
    ],
  },

  intro: {
    index: '01',
    label: 'How we do events',
    heading: 'We don’t do networking events.',
    text: 'We’ve been to plenty. Name tags, panels, pitches from people you never see again. So we build the opposite: a curated guest list, something fun to do together, and room for real conversations. Each series below does that in its own way.',
    principles: [
      {
        title: 'The guest list comes first.',
        text: 'We choose the people before the venue. If the room isn’t right, we don’t run it.',
      },
      {
        title: 'Do something together.',
        text: 'Dinner, padel, a workshop, a drink after work. Shared experiences get past small talk fast.',
      },
      {
        title: 'A room for every stage.',
        text: 'From fifteen seats at one table to 300+ at the Summit, there’s a format for where you are.',
      },
    ],
  },

  fifteen: {
    index: '02',
    label: 'The Fifteen',
    heading: 'The Fifteen',
    statement: 'One table. Fifteen people. One long dinner.',
    text: 'A curated group of founders. The right people in the right place, once a month.',
    detail: 'By application.',
    cta: FIFTEEN_CTA,
    more: { label: 'About the dinner', href: ROUTES.fifteen },
    image: { ...STOCK.dinnerTable, focus: '50% 55%' },
    inset: STOCK.dinnerTalk,
    caption: 'Once a month · Fifteen seats',
  },

  sidequests: {
    index: '03',
    label: 'Sidequests',
    heading: 'Sidequests',
    statement: 'Something different every month.',
    text: 'Padel, a perfume-making workshop, whatever no one else is planning. Do something fun together and the conversation takes care of itself.',
    ideas: ['Padel', 'Perfume-making', 'Whatever no one else is planning'],
    next: { label: 'Next up', match: 'side ?quests?|padel' },
    image: STOCK.padel,
    inset: { ...STOCK.greeting, focus: '50% 40%' },
  },

  workshops: {
    index: '04',
    label: 'Workshops',
    heading: 'Workshops',
    statement: 'Learn it in a room, not from a thread.',
    text: 'Small, hands-on sessions led by operators who have done the thing. Bring your laptop and your questions. You leave with something you can use on Monday.',
    facts: ['Small groups', 'Hands-on', 'Led by operators'],
    next: { label: 'Next up', match: 'workshop' },
    image: { ...STOCK.speaker, focus: '45% 50%' },
    caption: 'Bring a laptop · Leave with a plan',
  },

  afterFive: {
    index: '05',
    label: 'Founders After Five',
    heading: 'Founders After Five',
    statement: 'Close the laptop. Come have a drink.',
    text: 'An easy evening after work for founders and operators. No stage, no agenda. Good people, good drinks and conversations that run long.',
    next: { label: 'Next one', match: 'after five' },
    image: img(
      'event/boat-night-card-table.jpg',
      'Guests with drinks around a card table on an Elite Entrepreneurs night on the water',
      2000,
      1321,
      '55% 50%',
    ),
    inset: STOCK.mixer,
  },

  calendar: {
    index: '06',
    heading: 'Coming up.',
    calendarId: LINKS.lumaCalendarId,
    embedUrl: LINKS.lumaEmbed,
    link: { label: 'View on Luma', href: LUMA, external: true },
  },

  // DRAFT for Splash to approve. Every answer restates something already on the site.
  faq: {
    heading: 'Good to know.',
    items: [
      {
        question: 'What is Elite Entrepreneurs?',
        answer:
          'Elite Entrepreneurs runs invite-only, in-person events for founders and operators in Toronto. We host small dinners, activities like padel, hands-on workshops, after-work mixers and a flagship summit.',
      },
      {
        question: 'Who comes to the events?',
        answer:
          'E-commerce founders, agency owners, marketers and operators, SaaS and tech founders, investors and creators. We choose the guest list before we choose the venue.',
      },
      {
        question: 'How do I get an invite?',
        answer:
          'Request an invite on this site. It takes about two minutes. Our team reads every request, and when there’s a room that fits, you hear from us.',
      },
      {
        question: 'Why do you ask about revenue?',
        answer: 'It helps us put you in the right room, with people at your stage. Your answer is kept private.',
      },
      {
        question: 'Is this a networking event?',
        answer:
          'No. There are no name tags and no pitches from people you never see again. We bring the right people together, do something fun and leave room for real conversations.',
      },
      {
        question: 'Where are the events, and what do they cost?',
        answer:
          'Our events are in Toronto. Each one is different, so the date, place and price are on its page on our Luma calendar.',
      },
      {
        question: 'Can my brand partner with you?',
        answer:
          'Yes. Brands, agencies and tools partner with us to meet founders in person. Tell us what you’re after on the Partners page.',
      },
    ],
    cta: { label: 'Request an invite', href: ROUTES.invite },
  },
};

// ─── The Fifteen ──────────────────────────────────────────────────────────────
//
// Seats, price and guest profile confirmed by Splash in December 2026; the format comes from
// the dinner's Luma listing. Dates and times are never written here: they come from Luma.

const fifteenPage: FifteenPageContent = {
  seo: {
    title: 'The Fifteen: Private Founder Dinner in Toronto | Elite Entrepreneurs',
    description:
      'A private 15-seat dinner in Toronto for founders and operators running 7 to 8 figure businesses. $200 CAD per approved guest. Every request is reviewed.',
    path: ROUTES.fifteen,
    ogImage: OG_IMAGE,
  },

  hero: {
    heading: 'The Fifteen',
    lead: 'A private dinner in Toronto for founders and operators running 7 to 8 figure businesses.',
    cta: FIFTEEN_CTA,
    image: stock(
      'dinner-table',
      'A long candlelit dinner table set with flowers, glasses and folded napkins',
      1800,
      1200,
      '50% 62%',
    ),
    facts: [
      { label: 'Seats', text: 'Fifteen, at one table' },
      { label: 'For', text: 'Founders and operators doing 7 to 8 figures' },
      { label: 'Price', text: '$200 CAD per approved guest' },
      { label: 'Where', text: 'Toronto. Approved guests get the address' },
      { label: 'Entry', text: 'By approval. We review every request' },
    ],
    next: { label: 'Next dinner', match: 'fifteen' },
  },

  night: {
    heading: 'One table. One\u00a0long\u00a0dinner.',
    text: 'Good food and a room of people worth knowing. With fifteen seats, you can talk to everyone at the table.',
    points: [
      { title: 'No panels.', text: 'There’s no stage and no speaker. The conversation is the evening.' },
      { title: 'No pitches.', text: 'Nobody is there to sell to you, and you’re not there to sell to them.' },
      {
        title: 'Come ready to contribute.',
        text: 'Bring what you’re working on and what you’ve learned the hard way.',
      },
    ],
  },

  seat: {
    heading: 'How to get a seat.',
    steps: [
      { title: 'Request an invite.', text: 'Tell us about you, your business and who you want to be around.' },
      {
        title: 'We read it ourselves.',
        text: 'Our team reviews every request. Fifteen seats means we choose with care.',
      },
      { title: 'You get the details.', text: 'If you’re approved, we send you the address and everything you need.' },
    ],
    cta: FIFTEEN_CTA,
  },

  faq: {
    heading: 'Before you ask.',
    items: [
      {
        question: 'Who is The Fifteen for?',
        answer:
          'Founders and operators running 7 to 8 figure businesses who want a real conversation and have something to add to it.',
      },
      {
        question: 'How much does it cost?',
        answer: 'A seat is $200 CAD per approved guest. Requesting an invite is free.',
      },
      {
        question: 'Where is the dinner?',
        answer: 'In Toronto. We send the exact address to approved guests.',
      },
      {
        question: 'How do you choose the guests?',
        answer:
          'We read every request ourselves and look at your business, your stage and who you want to be around. There are only fifteen seats, so we can’t say yes to everyone.',
      },
      {
        question: 'When is the next one?',
        answer:
          'Dates go up on our Luma calendar, and on this page once they’re set. Request an invite and we’ll reach out when there’s a room that fits.',
      },
    ],
    cta: FIFTEEN_CTA,
  },
};

// ─── Invite ───────────────────────────────────────────────────────────────────

const invitePage: InvitePageContent = {
  seo: {
    title: 'Request an Invite | Elite Entrepreneurs',
    description:
      'Tell us about you and your business, and we’ll invite you to the Elite Entrepreneurs events that fit.',
    path: ROUTES.invite,
    ogImage: OG_IMAGE,
  },
  label: 'Request an invite',
  headline: { text: 'Get in the', accent: 'room.' },
  lead: 'We curate every room, so who is in it matters. Tell us a little about you and your business. It takes about two minutes.',
  steps: INVITE_STEPS,
  note: 'Your answers stay with us. We only share your details with event partners if you say so.',
  form: {
    submitLabel: 'Request an Invite',
    successTitle: 'You’re on the list.',
    successText: 'We’ll read your request and reach out when there’s a room that fits.',
    errorMessage: 'Your request could not be sent. Please try again in a moment.',
    unavailableMessage: 'We can’t take requests right now, so this one was not sent. Please try again later.',
    speaker: {
      title: 'Apply to speak',
      lead: 'Tell us about you and what you’d speak about.',
      question: 'What would you like to speak about?',
      submitLabel: 'Apply to speak',
      successTitle: 'Thanks for applying.',
      successText: 'We’ll read your application and reach out if there’s a fit.',
    },
    next: { newsletterTitle: 'Join our newsletter.', whatsappLabel: 'Join the WhatsApp group' },
  },
};

// ─── Podcast ──────────────────────────────────────────────────────────────────
//
// Pre-launch. The show's name comes from the homepage; everything else is still to be
// confirmed and is left empty on purpose: empty fields are not rendered.

const PODCAST_SHOW: PodcastShow = {
  title: 'Keeping It Real',
  /** Replaces the hero's lead once written. */
  description: '',
  /** Real, confirmed hosts only. */
  hosts: [],
  /** ISO date, e.g. '2027-02-03'. */
  launchDate: undefined,
  artwork: undefined,
  platforms: {
    spotify: '',
    apple: '',
    youtube: LINKS.youtube,
  },
};

/** Newest first. Nothing has been published yet. */
const PODCAST_EPISODES: PodcastEpisode[] = [];

const podcastPage: PodcastPageContent = {
  seo: {
    title: 'Podcast | Elite Entrepreneurs',
    description: 'Keeping It Real, the Elite Entrepreneurs podcast, is coming soon. Stay tuned.',
    path: ROUTES.podcast,
    ogImage: OG_IMAGE,
  },

  show: PODCAST_SHOW,
  episodes: PODCAST_EPISODES,

  hero: {
    label: 'A podcast by Elite Entrepreneurs',
    status: 'In production',
    headline: 'Coming Soooon',
    headlineText: 'Coming soon',
    subline: 'Stay tuned.',
    lead: 'Conversations with entrepreneurs, from the people behind Elite Entrepreneurs. The first episodes are on the way.',
    cta: { label: 'Keep me posted', href: '#stay-tuned' },
    image: STOCK.podcastMic,
    inset: STOCK.podcastCondenser,
  },

  studio: {
    index: '01',
    label: 'Behind the scenes',
    statement:
      'The best conversations at Elite rarely happen on stage. They happen at the table, in the hallway, after the room empties out. Soon, you can listen in.',
    text: 'Same people, same honesty, now with a microphone on the table.',
    images: [STOCK.podcastStudio, STOCK.podcastHeadphones],
    captions: ['Mic check', 'Levels'],
    dial: { start: 'Tuning in', end: 'Keeping It Real' },
  },

  episodesSection: {
    index: '02',
    label: 'Episodes',
    heading: 'Latest episodes.',
    listenLabel: 'Listen',
  },

  notify: {
    heading: 'Stay tuned.',
    text: 'Something worth listening to is on the way.',
    placeholder: 'you@company.com',
    submitLabel: 'Keep me posted',
    submittingLabel: 'Sending',
    successMessage: 'You’re on the list. We’ll let you know the moment the first episode is out.',
    errorMessage: 'Something went wrong on our side. Please try again in a moment.',
    unavailableMessage: 'Launch sign-ups are not open just yet. Please check back soon.',
    privacyNote: 'One email when we launch. No spam.',
    followLabel: 'Follow along',
    follow: [
      { label: 'Elite on Luma', href: LUMA, external: true },
      { label: 'Instagram', href: EE_INSTAGRAM, external: true },
      { label: 'Founder on LinkedIn', href: FOUNDER_LINKEDIN, external: true },
    ],
    listenLabel: 'Listen on',
  },
};

export const staticContentProvider: ContentProvider = {
  getSiteSettings: () => Promise.resolve(siteSettings),
  getHomePage: () => Promise.resolve(homePage),
  getPartnersPage: () => Promise.resolve(partnersPage),
  getAboutPage: () => Promise.resolve(aboutPage),
  getEventsPage: () => Promise.resolve(eventsPage),
  getFifteenPage: () => Promise.resolve(fifteenPage),
  getPodcastPage: () => Promise.resolve(podcastPage),
  getInvitePage: () => Promise.resolve(invitePage),
};
