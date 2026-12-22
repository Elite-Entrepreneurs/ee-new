---
name: Elite Entrepreneurs
description: Warm, editorial event site for a founder community. Relationships drive business.
colors:
  ivory: "#fdfcfa"
  beige: "#ece5db"
  taupe: "#b89a7a"
  brown: "#8b6348"
  deep-brown: "#594233"
  espresso: "#302820"
  gold: "#a07d45"
  gold-light: "#c9a86f"
  raised: "#ffffff"
  ivory-band: "#f6f3ee"
  stone: "#efeae2"
  muted: "#65564a"
  line: "#e4ded5"
  accent-wash: "#f3eee7"
typography:
  display:
    fontFamily: "Inter Tight, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.35rem + 4.9vw, 5.75rem)"
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Inter Tight, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.35rem + 2.6vw, 3.5rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Inter Tight, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.2rem + 1.1vw, 2.125rem)"
    fontWeight: 500
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Geist Mono, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    letterSpacing: "0.06em"
rounded:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
  xl: "32px"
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
    padding: "0 6px 0 24px"
    height: "50px"
  button-primary-hover:
    backgroundColor: "{colors.deep-brown}"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.espresso}"
    rounded: "{rounded.pill}"
    height: "50px"
  tag:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.deep-brown}"
    rounded: "{rounded.pill}"
    height: "28px"
  input:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.espresso}"
    rounded: "{rounded.sm}"
    padding: "14px 16px"
    height: "52px"
  panel:
    backgroundColor: "{colors.raised}"
    rounded: "{rounded.lg}"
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

A clean palette: warm white and soft ivory surfaces, one brown for actions, espresso for text. The homepage closes on one espresso band.

### Primary
- **Accent Brown** (brown): the one action color. Primary buttons, the eyebrow dot, focus rings and the closing phrase of hero headlines.
- **Deep Brown** (deep-brown): hover for primary buttons, accent text on tinted bands where Accent Brown would fail AA.

### Secondary
- **Gold** (gold, gold-light): podcast waveforms only.

### Neutral
- **Ivory** (ivory): the page ground.
- **Raised** (raised): cards, panels, the nav pill and secondary buttons.
- **Ivory Band** (ivory-band) and **Stone** (stone): alternate section bands and image placeholders.
- **Espresso** (espresso): all primary text.
- **Muted** (muted): supporting copy and metadata (AA on every surface).
- **Line** (line) and **Taupe** (taupe): hairlines; taupe for the stronger rule and tick marks.

**The One Brown Rule.** Accent Brown is the only action color. Nothing else on a page competes with it.

## Typography

**Display Font:** Inter Tight (with Geist, system sans)
**Body Font:** Geist (with system sans)
**Label/Mono Font:** Geist Mono
**Accent Font:** Instrument Serif, italic only, used for the one closing phrase of a page's display headline (e.g. "business.", "room."). Nowhere else.

**Character:** A tight, confident display cut over a calm, neutral reading face, with a mono for small facts. Every size comes from one role scale in `src/styles/ee/tokens.css`: display, h2, quote, title, statement, h3, large, lead, body, ui, small, label.

### Hierarchy
- **Hero** (500, ~88px at 1440, 0.95): the homepage headline, at the Display size, above the wide photo.
- **Display** (500, ~102px at 1440, 0.95): subpage hero headlines.
- **Feature headline** (500, ~85px at 1440, 0.96): the one statement headline on the homepage (the story).
- **Headline** (500, ~65px at 1440, 1.02): section headings. Every section heading uses this size, with `--head-gap` below it.
- **Quote** (500, ~38px): testimonial quotes.
- **Title** (500, ~39px): row and card titles.
- **Statement** (500, ~28px): argument lines and short statements.
- **Body** (400, 16px, 1.6): reading copy, kept under ~70 characters per line.
- **Label** (400, 12px, uppercase, +0.06em): mono indices, dates and metadata. Nothing on the site is smaller than 12px.

**The Tracking Floor Rule.** Headlines are tight but never tighter than -0.045em (display) or -0.04em (everything else).

## Layout

One spacing scale on a 4px base (spacing tokens above), plus fluid rhythm tokens that every page shares: `--hero-top` (nav to hero), `--hero-gap` (hero heading to its content), `--section-y` (top and bottom of every section, so two sections are always 2 × section-y apart), `--head-gap` (section header to content), `--block-gap` (one content block to the next) and `--row-y` (list rows). Headings with a statement directly under them sit tighter (`--space-lg`) because they read as one unit.

Content sits in a 1320px container with fluid gutters. Breakpoints: 640, 768, 992px.

## Elevation & Depth

Mostly flat: depth comes from tonal bands (ivory, ivory band, stone, raised) and hairlines. Shadows are rare and warm (espresso-tinted), used on the nav pill once scrolled, form panels and date badges.

## Shapes

Softly rounded photo frames (16 to 24px), pill buttons, tags and nav, round arrow chips. Section rails are a hairline with small tick marks at each end, carrying a short mono label only when it adds something the heading does not say (never a section number, never a repeat of the heading). Page heroes open straight on the headline, with no tag above it. The overlapping inset photo is kept for a few signature moments (home hero, Sidequests, About story), not every section.

## Components

### Buttons
- **Shape:** full pill with a round arrow chip that slides on hover.
- **Primary:** Accent Brown with white text; hover darkens to Deep Brown; pressing scales to 0.98.
- **Secondary:** Raised surface, espresso text, hairline border that darkens to espresso on hover.
- **Disabled:** 55% opacity, not clickable.

### Cards / Containers
- Form and call-to-action panels: Raised, 24px radius, `--card-pad`, soft warm shadow.
- Partner quote card: Raised, 16px radius, tighter padding (32 to 48px) than form panels so the quote leads. No card ever sits inside another card.

### Inputs / Fields
- 52px tall, 10px radius, a `--line-control` border (#9a7d60, 3:1 or better on ivory and raised) on the ivory ground; focus turns the border Accent Brown, lifts to Raised, and adds a soft brown ring. Errors use a deep red border and message.

### Icons
- Lucide only (`lucide-react`), through `ArrowIcon`, `CheckIcon` and `ICON_STROKE` in `src/components/ee/primitives.tsx`: 1.5px absolute stroke, sized to the text beside it. No emoji, no typed glyph arrows.

### Navigation
- A floating raised pill, links centered, Request an Invite on the right. Hides on scroll down, returns on scroll up; becomes a full menu on mobile.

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
