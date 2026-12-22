# Elite Entrepreneurs — homepage (Next.js)

The Elite Entrepreneurs homepage: a cinematic, editorial event site on **Next.js 16 (App Router)**,
React 19 Server Components, strict TypeScript, GSAP (ScrollTrigger + SplitText) and Lenis.

> **Launch checklist — read before deploying publicly.**
>
> - Indexing is off (`noindex`, disallow-all `robots.txt`) until `SITE_INDEXABLE=true` is set.
> - **Event photography** — the original site publishes only a few photos of the room. The crops in
>   `public/assets/ee/event/moment-*.jpg` come from 540px-wide interview stills; replace them with
>   full-resolution photography (see _Content & assets_).
> - **Upcoming guests** — the five portraits come from the speaker roster, not a confirmed lineup.
>   Replace them in `guests.guests` (`static-content.ts`) when the next edition's guests are public.
> - **Newsletter** — refuses sign-ups (HTTP 503) until `BEEHIIV_API_KEY` and `BEEHIIV_PUBLICATION_ID` are set.
> - **Privacy and terms** — drafts. Approve the text in `src/features/legal/content.ts`, then set
>   `LEGAL_IS_DRAFT` to `false` (this also lets them be indexed and adds them to the sitemap).
> - **Partners inquiry** — refuses submissions (HTTP 503, with an email fallback on the page) until
>   Notion (`NOTION_TOKEN` + `NOTION_PARTNER_DATABASE_ID`), `PARTNER_CRM_WEBHOOK_URL` and/or
>   `SLACK_PARTNER_WEBHOOK_URL` are set. Set
>   `NEXT_PUBLIC_PARTNER_BOOKING_URL` so "Book a call" opens the scheduler instead of the form, and
>   replace `[X]` in `partnersPage.inquiry.successMessage` with the confirmed response time.
> - **Invite requests** — `/invite` (the "Request an Invite" buttons) always shows the form, but refuses requests (HTTP 503,
>   with an error on the form) until Notion (`NOTION_TOKEN` + `NOTION_INVITE_DATABASE_ID`, see _Notion_),
>   `INVITE_CRM_WEBHOOK_URL` and/or `SLACK_INVITE_WEBHOOK_URL` are set. The questions and answer options live in `src/features/invite/schema.ts`.
> - **Podcast launch list** — `/podcast` refuses sign-ups (HTTP 503, "sign-ups are not open just
>   yet") until `PODCAST_NOTIFY_WEBHOOK_URL` is set. Show details (description, hosts, launch date,
>   artwork, Spotify / Apple / YouTube links) and episodes are empty in `PODCAST_SHOW` /
>   `PODCAST_EPISODES` (`static-content.ts`) and stay off the page until filled in.

## Commands

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
npm run typecheck            # tsc --noEmit (strict)
npm run lint                 # ESLint (next/core-web-vitals + typescript)
npm run format               # Prettier (+ Tailwind class sorting)
npm run test:e2e             # Playwright at 14 viewports: navigation, interactions, SEO, axe, overflow
npm run verify               # everything above, in order
```

Environment (see `src/config/site.ts`, validated with Zod at startup):

| Variable                          | Default                 | Purpose                                                                                                                  |
| --------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`            | `http://localhost:3000` | Canonical URLs, sitemap, Open Graph                                                                                      |
| `SITE_INDEXABLE`                  | `false`                 | `true` allows indexing (robots + meta robots)                                                                            |
| `NEXT_PUBLIC_PARTNER_BOOKING_URL` | unset                   | Scheduler behind every "Book a call" on `/partners` (build time). Unset: buttons go to the inquiry form                  |
| `PARTNER_CRM_WEBHOOK_URL`         | unset                   | Server only. Receives each partnership inquiry as flat JSON (HubSpot/GoHighLevel workflow webhook, Zapier, Make, n8n…)   |
| `PARTNER_CRM_WEBHOOK_TOKEN`       | unset                   | Server only, optional. Sent as `Authorization: Bearer <token>` to the CRM webhook                                        |
| `SLACK_PARTNER_WEBHOOK_URL`       | unset                   | Server only. Slack incoming webhook notified of each inquiry                                                             |
| `INVITE_CRM_WEBHOOK_URL`          | unset                   | Server only. Receives each invite request as flat JSON (HubSpot/GoHighLevel workflow webhook, Zapier, Make, n8n…)        |
| `INVITE_CRM_WEBHOOK_TOKEN`        | unset                   | Server only, optional. Sent as `Authorization: Bearer <token>` to the invite webhook                                     |
| `SLACK_INVITE_WEBHOOK_URL`        | unset                   | Server only. Slack incoming webhook notified of each invite request                                                      |
| `NOTION_TOKEN`                    | unset                   | Server only. Notion connection API token (`ntn_…`), shared by every form that saves to Notion                            |
| `NOTION_INVITE_DATABASE_ID`       | unset                   | Server only. The "Invite requests" Notion database (id or full URL). Each request becomes a row                          |
| `PODCAST_NOTIFY_WEBHOOK_URL`      | unset                   | Server only. Receives each podcast launch-list sign-up as flat JSON (email tool automation, CRM webhook, Zapier…)        |
| `PODCAST_NOTIFY_WEBHOOK_TOKEN`    | unset                   | Server only, optional. Sent as `Authorization: Bearer <token>` to the podcast webhook                                    |
| `NOTION_PARTNER_DATABASE_ID`      | unset                   | Server only. The "Partner inquiries" Notion database (id or full URL), shared with the same connection                   |
| `PARTNER_DECK_URL`                | unset                   | Server only (read at build and per request). Deck link, given to people who ask for it in the inquiry form               |
| `NEXT_PUBLIC_PARTNER_VSL_URL`     | unset                   | Partner video on `/partners`: YouTube, Vimeo, Loom or .mp4 link (build time)                                             |
| `BEEHIIV_API_KEY`                 | unset                   | Server only. Beehiiv API key with `subscriptions:write`                                                                  |
| `BEEHIIV_PUBLICATION_ID`          | unset                   | Server only. Beehiiv publication (`pub_…`) that receives sign-ups                                                        |
| `NEXT_PUBLIC_WHATSAPP_GROUP_URL`  | unset                   | WhatsApp invite link shown after an invite request (build time)                                                          |
| `NEXT_PUBLIC_META_PIXEL_ID`       | unset                   | Meta pixel id (build time)                                                                                               |
| `NEXT_PUBLIC_X_PIXEL_ID`          | unset                   | X pixel id (build time)                                                                                                  |
| `NEXT_PUBLIC_X_EVENT_*`           | unset                   | X event ids (`tw-…`), one each: `PARTNER_INQUIRY`, `INVITE_REQUEST`, `NEWSLETTER_SIGNUP`, `PODCAST_NOTIFY`, `LUMA_CLICK` |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`   | unset                   | GA4 measurement id, `G-…` (build time)                                                                                   |
| `NEXT_PUBLIC_VERCEL_ANALYTICS`    | unset                   | `true` once Web Analytics is enabled in the Vercel project (build time)                                                  |

## Architecture

```
src/
  app/                      routing only: layout, page, robots, sitemap, not-found, fonts, globals.css
  config/site.ts            validated environment + site constants
  services/content/         content layer (Sanity-ready): types, provider interface, static content
  components/ee/            design-system primitives (Display, Eyebrow, ArrowLink, MediaFrame, Grain),
                            SiteNav (client), SiteFooter
  features/home/sections/   one Server Component per homepage section
  features/home/components/ IntroLoader, TestimonialCarousel (client)
  features/newsletter/      NewsletterForm (client, React Hook Form + Zod)
  lib/motion/               gsap.ts (plugin registration), SmoothScroll (Lenis), PageMotion, Cursor
  styles/ee/                tokens, reset, primitives, chrome (nav/footer), home (homepage sections), motion
```

### Homepage sections

Structure and copy follow the content brief (“EE Website: Page-by-Page Brief”, Home), in its
order: 1 Hero · 2 Proof strip + logo strip · 3 Why we exist (`#about`) · 4 Who you’ll meet
(`#community`) · 5 The ecosystem (`#ecosystem`) · 6 Coming up, Luma embed (`#events`) · 7 What it
feels like (`#gallery`) · 8 What people say (`#speakers`) · 9 Podcast (`#podcast`) · 10 Partner
band · 11 Newsletter (`#newsletter`). Nav and footer are unchanged.

Text in `[brackets]` renders as a marked placeholder (`SlotText`). Buttons point at the
brief’s pages (`/events`, `/partners`, `/about`); a link with an empty `href` (YouTube) renders
disabled. Interactive pieces are small client components in `features/home/components`
(`EcosystemIndex`, `TestimonialStage`, `RecapVideo`); everything else is server-rendered.

### Design system

- **Colour** (`styles/ee/tokens.css`): near-black stage (`--ee-ink`), warm bone paper for contrast
  sections (`.theme-light`), and one accent — signal amber `--ee-signal`, taken from the brand's
  own hero footage. Use it sparingly.
- **Type**: Archivo (variable width axis — condensed 800/900 for display, normal width for body),
  Instrument Serif italic for single accent words, JetBrains Mono for labels and metadata. All via
  `next/font/google`, self-hosted at build time.
- Tailwind v4 is available with the `tw:` prefix and maps to the same tokens (`tw:bg-ink`,
  `tw:text-signal`, `tw:font-mono`).

### Motion

All motion is attached by `PageMotion` through `data-*` hooks (documented at the top of
`lib/motion/page-motion.tsx`) and created inside `gsap.context` / `gsap.matchMedia`, so every
tween and ScrollTrigger is reverted on unmount.

- Pre-animation states live in CSS under `html.has-motion`, a class set before first paint only
  when JS runs and motion is allowed. Without JS or with `prefers-reduced-motion` everything is
  simply visible; a 4s failsafe (`motion-fallback`) shows everything if motion never starts.
- Lenis eases wheel scrolling only (native on touch). Nothing is pinned and no scroll is hijacked;
  the community section uses CSS `position: sticky`.
- The intro loader plays once per session. Background videos pause off-screen and never play
  with reduced motion. The custom cursor and magnetic buttons only exist for fine pointers.

## Partners page (`/partners`)

`src/app/partners/page.tsx` renders the nine sections of the Partners brief in order, one Server
Component each in `src/features/partners/sections`: Hero · Who's in the room · Why brands partner
· What partners get · Ways to work together · Who's behind it · Partner stories · Past partners ·
Partnership inquiry. Copy lives in `partnersPage` (`static-content.ts`); the nav and footer are the
shared ones, with homepage anchors rewritten to `/#…` (`lib/site-links.ts`). Styles:
`styles/ee/partners.css`. Motion uses the same `PageMotion` hooks as the homepage.

- **Partner stories** — each story takes `quote`, `person` (`name`, `role`) and `result`
  (`value`, `label`). Until a quote is supplied the card shows an explicit "Story in progress"
  state; nothing is presented as a testimonial before it is one.
- **Inquiry pipeline** — `InquiryForm` (client, React Hook Form + the shared Zod schema in
  `features/partners/schema.ts`) posts to `POST /api/partner-inquiry`, which validates again,
  checks the origin, a honeypot and a per-instance rate limit, then calls
  `services/partners/inquiry.ts`:
  - CRM configured → the CRM must accept it; Slack is then notified. If the CRM fails but Slack
    accepts, the visitor still gets the confirmation and the Slack message is flagged
    "CRM sync failed, add manually".
  - Only Slack configured → Slack must accept it. Nothing configured → 503, never a fake success.
  - Every form session sends one `submissionId` (also in the CRM payload for de-duplication);
    repeats with the same id are delivered once. The button is disabled while sending.
- **Photography** — the hero main image and the "ways" thumbnails are the Unsplash stand-ins
  (`stock/`); the room, the on-camera still, the venue and Splash's portrait are Elite's own.
- **Logos** — the supplied logos are white-only, so they are tinted to ink with CSS. Drop in
  full-colour files to show brand colours (and remove the `filter` in `.pt-wall__logo`).

## Podcast page (`/podcast`)

Pre-launch announcement: Hero ("Coming Soooon" / "Stay tuned.") · Behind the scenes · (Episodes) ·
Stay tuned sign-up. Sections live in `src/features/podcast/sections`, copy and show data in
`podcastPage` (`static-content.ts`), styles in `styles/ee/podcast.css`.

- **Show data** — `PODCAST_SHOW` holds the title (from the homepage: "Keeping It Real"),
  description, hosts, launch date, artwork and platform URLs. Empty fields render nothing: no
  placeholder hosts, no countdown, no empty "Listen on" row.
- **Episodes** — add entries to `PODCAST_EPISODES` (newest first, `PodcastEpisode` in
  `services/content/types.ts`) and the Episodes section appears with a featured episode
  (`episodesSection.featured` slug, else the newest) and the archive.
- **Launch list** — `NotifyForm` posts to `POST /api/podcast-notify` (origin check, honeypot,
  rate limit, one `submissionId` per form session), which forwards `{ submissionId, source,
email, submittedAt, pageUrl }` to `PODCAST_NOTIFY_WEBHOOK_URL`. Success is shown only after
  the webhook accepts it; unset → 503 and an honest "not open yet" message.
- **Motion** — `PodcastMotion` (letter reveal and O echo, "Stay tuned" tuning in, frame reveals,
  pointer depth, scroll-tuned dial) on top of `PageMotion`. `Waveform` is a canvas that only runs
  on screen and draws one still frame with reduced motion. Nothing implies audio is playing.
- **Follow along** — only the profiles already verified in the footer (Luma, founder Instagram,
  founder LinkedIn).
- **Photography** — `stock/podcast-mic`, `podcast-studio`, `podcast-condenser`,
  `podcast-headphones` are Unsplash stand-ins with no people in frame.

## Notion (invite requests)

Each "Request an Invite" submission becomes a row in a Notion database. Code:
`src/services/notion/` (shared client, cell builders, column sync) and
`src/services/invites/notion.ts` (the invite columns and how each answer maps to them).

**Setup**

1. In Notion, a workspace owner creates a connection at notion.so/profile/integrations with
   **API token** authentication and **Insert content** capability, and copies the token.
2. Create an empty full-page database, e.g. "Invite requests", and add the connection to it
   (database **•••** → **Connections**).
3. Set `NOTION_TOKEN` and `NOTION_INVITE_DATABASE_ID` (the database URL works) in `.env.local`
   and in Vercel (Production and Preview), then redeploy.

The first submission creates every column, grouped as the form asks them: Name, Status (New ·
Reviewing · Invited · Waitlist · Declined, for the team), Submitted, contact details, business,
"right now" answers as tags, event preferences, Partner consent and Submission ID. Columns you
add by hand are left alone; a column whose type you change is skipped (and logged) instead of
blocking the row.

**Delivery rules** — Notion and the CRM webhook (whichever are set) are written in parallel; the
visitor sees success only once at least one accepts the request. Slack, if set, is notified and
flags any destination that failed. Retries are de-duplicated by submission id.

**Adding a form** (e.g. Partners) — define its columns and row mapping like
`services/invites/notion.ts`, call `addRow` from its delivery code, and add one
`NOTION_<FORM>_DATABASE_ID` setting. The token is shared.

**Adding a question** — add it to the form schema, then one column in `INVITE_COLUMNS` and one
cell in `inviteRow`; the column appears in Notion with the next submission.

**Local testing without Notion** — `NOTION_API_BASE_URL=http://127.0.0.1:<port>` points the client
at a stand-in server (loopback hosts only).

## Content & assets

Content lives in `src/services/content/static-content.ts`, typed by `types.ts`. Sources: the
original site (eliteentrepreneurs.ca — speakers, testimonials, partners, event format and the
August 2026 summit) and public listings for the September 2025 Toronto summit. Nothing is
invented; unknown facts render as “To be announced”.

| Asset                                | Source / note                                                    |
| ------------------------------------ | ---------------------------------------------------------------- |
| `public/assets/ee/stock/*`           | Stand-in photography from Unsplash (free licence) — **replace**  |
| `public/assets/ee/video/hero.mp4`    | Original site hero footage (+ poster)                            |
| `public/assets/ee/speakers/*`        | Original site speaker portraits (1080×1350)                      |
| `public/assets/ee/attendees/*`       | Original site testimonial portraits                              |
| `public/assets/ee/sponsors/*`        | 2026 summit partner logos (white)                                |
| `public/assets/ee/event/summit-room` | Crop of the original OG photo (title band removed) — **replace** |
| `public/assets/ee/event/moment-*`    | Crops of interview stills (captions removed) — **replace**       |
| `public/assets/ee/event/venue-*`     | Omni King Edward ballroom (original site)                        |
| `public/assets/ee/event/the-seat`    | Original site “reserve your seat” image                          |

**To fill the homepage placeholders:** edit `homePage` in `static-content.ts` (testimonial
quotes, mixer names, newsletter headline, `LINKS.youtube`).
