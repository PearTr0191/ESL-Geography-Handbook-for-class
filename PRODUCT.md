# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite 6 + TypeScript, static multi-page (one HTML document per route), hand-authored CSS. No
framework, no account, no API, no database. Pinned by the implementation brief.

## Users

Grade 12 students in class A9K56 at Foreign Language Specialized School (FLSS), VNU. They open
the site in two different moments: at a laptop at home to revise a lesson, and on a phone between
classes to look up one word or flip a card. Both moments are first-class; neither is a fallback.

## Product Purpose

A bilingual English–Vietnamese field guide to the Grade 12 geography curriculum, read as a
five-chapter atlas of Vietnam: physical geography, population, economic sectors, regions and
seas, and local geography. Each chapter pairs a photograph with a short field note. Behind the
atlas sits the complete handbook: 24 lessons and 574 terms with IPA, part of speech,
definitions, Vietnamese meanings and worked examples, a flashcard view of every entry, and a
bank of two hundred practice questions, forty drawn at random per attempt, with an explanation
after every answer and a points-based score.

## Positioning

The class's printed handbook, opened as an atlas. The home route should feel like reading a
field atlas; the handbook remains the reference at the back of the book. The first visit should
reward attention; the tenth should reach a single word in seconds. Nothing about the reading
experience is sacrificed to the scenery.

## Operating Context

- Revision across a school year, and last-mile lookup during a lesson or a break.
- The manuscript is the authority: `G12 Geography Vocabulary Handbook.md`, 24 lessons, 574 terms.
- The five atlas chapters group that material in curriculum order; they are an editorial route
  into the handbook, not a replacement for lesson numbers or entry wording.
- Students read Vietnamese and English side by side; diacritics and IPA must survive every
  surface, font and zoom level.
- The site is opened directly by URL, refreshed, and navigated with Back; deep links are shared
  between students.

## Capabilities and Constraints

- Three routes: the five-chapter atlas home, the handbook reader, independent practice.
- Home: a registered white province map of Vietnam over local terrain imagery, five chapter
  sections with photographs and field notes, and routes into the handbook and practice.
- Handbook: accent-insensitive search, real Bài index, book spread and flashcard views of the
  same entry, saved reading position.
- Practice: a bank of 200 four-option questions; each attempt draws 40 at random, with locked
  immediate feedback, a points-and-percentage score, back navigation, and results with review
  links back into the handbook.
- No live map service, no network dependency at runtime beyond the shipped assets.
- WCAG 2.1 AA is the agreed bar.
- Deployment target is undecided; the build must work from a sub-directory.

## Brand Commitments

- Public credits are **A9K56** and **Foreign Language Specialized School**. Grade 12 describes the
  material. The teacher credit on the printed cover is omitted.
- The A9K56 koi mark belongs in the header; the PTCNN crest in the footer.
- The printed cover is the approved visual reference: brown display type, curved “Geography”,
  torn map edges, open paper at the centre. Vietnam replaces the globe illustration.
- Palette sampled from the printed vocabulary spread: `#EEE0CA`, `#60311B`, `#CDD4B2`, `#BE9964`,
  `#ADAC9D`.
- Bricolage Grotesque for display, Source Sans 3 for reading, an IPA-capable serif for
  pronunciation.

## Evidence on Hand

- `G12 Geography Vocabulary Handbook.md` — authoritative manuscript, 5,835 lines.
- `1.png` cover composition, `2.png` lesson opener, `3.png` vocabulary spread.
- `D:/Projects/class logo reveal/k56-koi-reveal/Logo nền trong.png` — 2000 × 1500 transparent
  class artwork.
- PTCNN crest at `https://ulis.vnu.edu.vn/files/uploads/2023/08/Logo-CNN-BIG.png` (625 × 629).
- GeoVN `provinces.geojson` pinned at commit `766b6bed`, 34 first-level features.
- NASA Blue Marble Next Generation via GIBS WMS 1.1.1.
- No testimonials, usage numbers or performance claims exist; do not invent any.

## Product Principles

1. The manuscript is the only source of wording. Never paraphrase a definition to fit a layout.
2. Reading comes before spectacle. Motion serves orientation and never moves text a student is
   trying to read.
3. A word is reachable in seconds from any page, by search, by lesson, or by a shared link.
4. Vietnamese is not a secondary language; it gets the same typographic care as English.
5. The cover earns attention once; the reader earns return visits.

## Accessibility & Inclusion

WCAG 2.1 AA: AA contrast for all text, full keyboard operation, visible focus, reduced motion
honoured, and screen-reader labels on search, the view switch and quiz feedback. Vietnamese
diacritics must render at every zoom level, including 200%.