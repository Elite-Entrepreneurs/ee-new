---
name: Elite Entrepreneurs
description: Warm, editorial event site for a founder community. Relationships drive business.
colors:
  ivory: "#fbf9f4"
  beige: "#efe7d3"
  taupe: "#d0ac82"
  brown: "#492c2a"
  deep-brown: "#492c2a"
  espresso: "#231f1e"
  gold: "#c8965a"
  gold-light: "#e0bd92"
  raised: "#ffffff"
  ivory-band: "#f7f0df"
  stone: "#efe8d6"
  muted: "#6b5754"
  line: "#d9ccb4"
  line-on-cream: "#d2c3a7"
  line-control: "#94776b"
  accent-wash: "#f7f0df"
typography:
  display:
    fontFamily: "Inter Tight, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1rem + 5vw, 6rem)"
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Inter Tight, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1rem + 3.4vw, 4.25rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Inter Tight, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.2rem + 1.2vw, 2.25rem)"
    fontWeight: 500
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Geist Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    letterSpacing: "0.06em"
rounded:
  print: "4px"
  photo: "10px"
  control: "10px"
  cutout: "16px"
  panel: "24px"
  pill: "999px"
spacing:
  2xs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.brown}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0 5px 0 24px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "#65433f"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.espresso}"
    rounded: "{rounded.pill}"
    height: "52px"
  tag:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.deep-brown}"
    rounded: "{rounded.pill}"
    height: "28px"
  input:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.espresso}"
    rounded: "{rounded.control}"
    padding: "13px 16px"
    height: "52px"
  panel:
    backgroundColor: "{colors.raised}"
    rounded: "{rounded.panel}"
---

# Design System: Elite Entrepreneurs

## Overview

**Creative North Star: "The Warm Room"**

The site should feel like walking into a good evening: warm light, real people, nothing corporate. Everything sits on a clean warm-white ground with espresso-brown type, and the event photography does the persuading. Headlines are large, medium-weight and tightly set; everything else is quiet so the people in the photos and the quotes carry the trust.

The look is settled. Work on this site refines it (spacing, type, states, polish) and does not replace it. It must never read as a corporate conference (stock photos, blue gradients, speaker grids), as flashy luxury (black and gold, velvet rope), or as loud hype (neon, countdowns, all-caps urgency).

**Key Characteristics:**
- Warm white and brown palette, one accent brown. The only gradient is the wash behind type on photos.
- Big, tight Inter Tight headlines; Geist for reading; Geist Mono for small uppercase labels.
- Real event photography in softly rounded frames, often overlapped.
- Soft, inviting components: pill buttons, round arrow chips, gentle motion.
- Hairlines and section rails instead of boxes.
- One icon set: Lucide, 1.5px line at every size, only where it helps scanning.

## Colors

From the EE Brand Guidelines (v1.0): maroon brown #492C2A, Paperwhite #F7F0DF, white and black, with the guide's tan as a decorative accent. The homepage closes on one maroon band.

### Primary
- **Accent Brown** (brown): the brand's maroon brown (#492C2A), the one action color and the dark bands. Primary buttons, the eyebrow dot, focus rings and the closing phrase of hero headlines.
- **Deep Brown** (deep-brown): same maroon; kept as a separate role. Primary buttons lighten to #65433f on hover, because the maroon is already dark.

### Secondary
- **Tan** (gold, gold-light): the guide's logo-diamond tan. Podcast details and icons on maroon only; never small text on light surfaces (2.5:1).

### Neutral
- **Ivory** (ivory): the page ground.
- **Raised** (raised): cards, panels, the nav pill and secondary buttons.
- **Paperwhite** (ivory-band) and **Stone** (stone): alternate section bands and image placeholders.
- **Espresso** (espresso): brand black, softened. All primary text.
- **Muted** (muted): supporting copy and metadata (AA on every surface).
- **Line** (line, line-on-cream), **Taupe** (taupe) and **Control line** (line-control): see Borders.

**The One Brown Rule.** Accent Brown is the only action color. Nothing else on a page competes with it.

## Typography

**Display Font:** Inter Tight (with Geist, system sans)
**Body Font:** Geist (with system sans)
**Label/Mono Font:** Geist Mono
**Accent Font:** Instrument Serif, italic only, used for the one closing phrase of a page's display headline (e.g. "business.", "room."). Nowhere else.

**Character:** A tight, confident display cut over a calm, neutral reading face, with a mono for small facts. Every size comes from one role scale in `src/styles/ee/tokens.css`: display, h2, quote, title, statement, h3, large, lead, body, ui, small, label.

### Hierarchy
- **Display** (500, ~88px at 1440, 0.95): page hero headlines, homepage included.
- **Headline** (500, ~65px at 1440, 1.02): section headings. Every section heading uses this size, with `--head-gap` below it.
- **Quote** (500, ~38px): testimonial quotes.
- **Title** (500, ~36px): row and card titles.
- **Statement** (500, ~28px): argument lines and short statements.
- **Body** (400, 17px, 1.6): reading copy, kept under ~70 characters per line.
- **Label** (400, 12px, uppercase, +0.06em): mono indices, dates and metadata. Nothing on the site is smaller than 12px.

**The Tracking Floor Rule.** Headlines are tight but never tighter than -0.045em (display) or -0.04em (everything else).

## Layout

One spacing scale on a 4px base (spacing tokens above), plus fluid rhythm tokens that every page shares: `--hero-top` (nav to hero), `--hero-gap` (hero heading to its content), `--section-y` (top and bottom of every section, so two sections are always 2 × section-y apart), `--head-gap` (section header to content), `--block-gap` (one content block to the next), `--row-y` (list rows) and `--band-y` (one-line bands: past partners, partner strip). `--card-pad` is for panels, `--tile-pad` for tiles. Headings with a statement directly under them sit tighter (`--space-lg`) because they read as one unit.

Two neighbouring sections never share the same background, so every section has a visible start. Everything on a page, hero headline included, starts on the same left edge.

Content sits in a 1320px container with fluid gutters. Breakpoints: 640, 768, 992px.

## Elevation & Depth

Mostly flat: depth comes from tonal bands (ivory, ivory band, stone, raised) and hairlines. Shadows are rare and warm (espresso-tinted), used on the nav pill once scrolled, form panels and date badges.

## Borders

What a line does decides how dark it is. If someone has to guess whether a thing can be clicked, its border is wrong.

| Token | Job | Contrast |
|---|---|---|
| `--line` | Separates things you read: rows, panels, footer. Darkens by itself on cream. | ~1.5:1 |
| `--line-strong` | Separates rows you can click: FAQ, calendar, name list, tabs. | ~2:1 |
| `--line-control` | The edge of anything you click or type in: fields, chips, outline and round buttons. | 3:1 or better |
| `--line-on-dark`, `--line-control-on-dark` | The same two jobs on maroon. | |

Lists you read have a line above the first row and none below the last. Lists you click close at both ends.

## Shapes

The corner says what kind of thing it is:

- **Pill** (`--r-pill`): something you press. Tags and the nav bar share it.
- **10px** (`--r-photo`, `--r-control`): photos, tiles, form fields and notices.
- **24px** (`--r-panel`): a panel holding a form, a quote or a call to action.
- **4px** (`--r-print`): printed photos with a white border.
- **Overlapping photos** sit in a `--cutout` ring (6px) with `--r-cutout`, so ring and photo corners run parallel.

 Section rails are a hairline with small tick marks at each end, carrying a short mono label only when it adds something the heading does not say (never a section number, never a repeat of the heading). Page heroes open straight on the headline, with no tag above it. The overlapping inset photo is kept for a few signature moments (home hero, Sidequests, About story), not every section.

## Components

### Control sizes
Two heights for everything you press or type in: `--control` (52px: buttons, fields, email fields) and `--control-sm` (44px: menu bar, chips, round buttons). 44px is also the smallest touch target.

### Buttons
- **Shape:** full pill with a round arrow chip that slides on hover.
- **Primary:** Accent Brown with white text; hover lightens to #65433f; pressing scales to 0.98.
- **Secondary:** Raised surface, espresso text, a `--line-control` border that darkens to espresso on hover.
- **Disabled:** 55% opacity, not clickable.

### Links
- A text link has a quiet underline at rest; the full-strength one draws over it on hover. Hover always makes a link look more like a link, never less.
- A tile or row that is a link carries the round arrow (`.hm-tile__go`, `.cal__go`). Tiles without the arrow are not clickable.

### Cards / Containers
- Form and call-to-action panels: Raised, 24px radius, `--card-pad`, soft warm shadow.
- Partner quote card: Raised, 24px radius, tighter padding (32 to 48px) than form panels so the quote leads. No card ever sits inside another card.

### Inputs / Fields
- 52px tall, 10px radius, a `--line-control` border (#94776b, 3:1 or better on ivory and raised) on the ivory ground; focus turns the border Accent Brown, lifts to Raised, and adds a soft brown ring. Errors use a deep red border and message.

### Icons
- Lucide only (`lucide-react`), through `ArrowIcon`, `CheckIcon` and `ICON_STROKE` in `src/components/ee/primitives.tsx`: 1.5px absolute stroke, sized to the text beside it. No emoji, no typed glyph arrows.

### Navigation
- A floating raised pill, links centered, the current page filled in beige (hover is lighter, so where you are always outranks what you point at), Request an Invite on the right. Hides on scroll down, returns on scroll up; becomes a full menu on mobile.

## Do's and Don'ts

### Do:
- **Do** take every size and space from the tokens in `src/styles/ee/tokens.css`.
- **Do** let real event photos and named quotes carry the page.
- **Do** keep related things closer than unrelated ones: heading and its statement tight, sections generous.

### Don't:
- **Don't** add gradients, neon, or black-and-gold luxury styling.
- **Don't** use stock or conference imagery.
- **Don't** nest cards, or give every card the same padding regardless of role.
- **Don't** set text below 12px or headlines tighter than the tracking floor.
