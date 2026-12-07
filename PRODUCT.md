# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: founders and operators building online.** E-commerce founders, agency owners, marketers and operators, mostly in and around Toronto. They want to meet people worth knowing, build real long-term relationships, and have a good time doing it. They come to the site to see what the events are and to request an invite. Future design work puts this audience first.

**Secondary: partners.** Brands, agencies and tools that sell to that same audience and want to sponsor, speak or run activations. They come to the Partners page to judge whether the room is worth it, then send an inquiry or book a call. Partners matter because founders are in the room.

## Product Purpose

Elite Entrepreneurs runs in-person events for founders and operators: The Fifteen (one table, fifteen people, one long dinner), Sidequests (padel and other activities), Workshops, After Five mixers, and the annual Summit. There is also a podcast (Keeping It Real, coming soon) and a weekly newsletter (Splash's Scripts).

The site exists to turn the right visitors into two actions:

1. **Invite requests** from founders and operators, through `/invite`.
2. **Partner inquiries** from brands, through the form on `/partners` or a booked call.

Luma RSVPs and newsletter signups exist but are not what success is measured by.

## Positioning

Relationships drive business, and real relationships are built through authenticity, which comes from in-person experiences, not networking events. Elite Entrepreneurs brings good people together and makes sure they have fun. Rooms are curated and invite-only, and Splash (the founder) personally knows and introduces people. A generic founder event or conference cannot truthfully claim that personal curation or that track record of trust.

## Operating Context

- Events are listed and RSVP'd on Luma (calendar `cal-cZXdkI64HNrkwmv`); the Events page reads upcoming dates from the public Luma feed and shows "To be announced soon." when none exist.
- Invite requests and partner inquiries are sent to a CRM and/or Slack via webhooks; until those are configured the forms refuse with an email fallback.
- Partners evaluate the site alongside a sales call; the inquiry form qualifies them (partnership type, outcomes, audience, budget, timing).
- Site content is managed in code (`src/services/content/static-content.ts`); the owner tracks requested changes in a Notion page ("website changes: what's left").

## Capabilities and Constraints

- Next.js 16 App Router, React 19 Server Components, strict TypeScript, GSAP + Lenis motion. Pages: Home, Events, Partners, About, Invite, Podcast (coming soon).
- Indexing is off until launch (`SITE_INDEXABLE`).
- Copy rules: no em dashes; the brand speaks as "we".
- Undecided: the four company values (About page placeholders), the Beehiiv newsletter embed, the first Workshop date, whether "Who's in the room" groups change, the podcast launch details.

## Brand Commitments

- Name: Elite Entrepreneurs (EE). Founder: Splash. Related businesses: Mint Ave (email marketing agency for e-commerce brands) and Growth Writer (1,000+ member email marketing community).
- Voice: direct, warm, plain-spoken, first person plural ("we"). No em dashes. Core line: "Relationships drive business."
- Who it's for: founders and operators who believe relationships drive business, want long-term relationships rather than contacts, and give first. Not for people who come to pitch, lead with ego, or only show up to take.

## Evidence on Hand

- Real event photography in `public/assets/ee/event/` and attendee/speaker portraits in `public/assets/ee/attendees/`, `speakers/` and `partners/`.
- Attendee testimonials: Max Sturtevant, Tarun Kamath, Dylan Blyuss, Umar S., Eddie Maalouf, Brandon Carter.
- Partner testimonials: Omnisend (Adelė Grigūnaitė), Commas (Skar Z.), CreoSocial (Steven Baterina). GoHighLevel and American Express are past partners with quotes pending.
- Numbers: 10+ events, 1,000+ attendees, 300+ at the last Summit. "100% sponsor satisfaction" is used on the Partners page and is awaiting the owner's confirmation.
- Do not fabricate testimonials, attendee counts, partner logos, speakers or results beyond these.

## Product Principles

1. **Founders first.** The room is the product; every page should make a good founder want to be in it.
2. **Show the people, not the venue.** Real faces, real names and real quotes carry the trust.
3. **Authentic over polished.** Fun and human beats corporate; never read like a conference or a networking mixer.
4. **Selective, and say so.** Being invite-only and turning the wrong people away is part of the value.
5. **Partners buy access to trust.** Partner pages sell relationships and introductions, not logo placement.
