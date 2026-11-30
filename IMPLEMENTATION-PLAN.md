# A9K56 Geography Vocabulary Handbook

## Implementation brief for Kilo

Build a three-page English–Vietnamese study site for A9K56 at Foreign Language Specialized School. A student should be able to uncover Vietnam’s terrain, open a particular vocabulary entry, switch that entry into a flashcard, and practise with a 40-question quiz drawn at random from a bank of 200. The first visit should feel like opening the class’s printed handbook. The tenth visit should get a student to a word in seconds.

The class approved the printed cover as the visual reference, Vietnam as the hero centrepiece, a white provincial map over colour satellite imagery that shows via liquid cursor reveal, and independent practice with immediate explanations. Use **A9K56** and **Foreign Language Specialized School** for public credits. The A9K56 koi mark belongs in the header and the PTCNN crest in the footer. Grade 12 describes the material. Omit the teacher credit visible on the original cover.

The dimensions, type choices, gestures and technical architecture below are proposed implementation decisions. Use them as the starting specification. The last section contains prompts for one implementation session at a time.

The proposed home-hero alternative is documented in [HERO-PLAN.md](./HERO-PLAN.md). Until that proposal is explicitly adopted, this implementation brief remains authoritative; if adopted, it supersedes only the reconciled home-cover choices and does not replace the rest of this brief.

## 1. Inputs and source of truth

Start in `D:/Projects/gỡ địa/`. The source brief mentioned a DOCX. The actual workspace contains a UTF-8 Markdown handbook and three PNG references. Build from those files.

| Input | Use |
|---|---|
| `G12 Geography Vocabulary Handbook.md` | Authoritative spelling, lesson order, terms, IPA, parts of speech, definitions, Vietnamese meanings, examples and translations. |
| `1.png` | Cover composition. Notice the brown display type, curved “Geography”, torn map edges and open paper in the centre. Borrow the materials. Keep all live headings selectable. Vietnam takes the central position occupied by the globe illustration on the print cover. |
| `2.png` | Lesson opener. Borrow the broad sage and ochre shapes, fine botanical drawing, generous space and bilingual hierarchy. |
| `3.png` | Vocabulary spread. Borrow the relationship between headword, definition and examples, the fine rules and the contour motif. Move ornament into margins wherever it would cross reading text. |
| `D:/Projects/class logo reveal/k56-koi-reveal/Logo nền trong.png` | Confirmed 2000 × 1500 transparent class artwork, showing the koi, A9 and K56 lettering. Trim transparent padding on an exported copy. Keep the original proportions and colours. |
| Official PTCNN artwork | The school homepage references a 625 × 629 RGBA crest. Fetch the original once during asset preparation, preserve its blue and white artwork, and serve a local derivative in the footer. [Official crest](https://ulis.vnu.edu.vn/files/uploads/2023/08/Logo-CNN-BIG.png) · [School website](https://flss.vnu.edu.vn/) |

The current manuscript contains **24 lessons, 574 term headings, 574 definitions, 574 English examples and 1,148 Vietnamese lines beginning with an arrow**. Use this per-lesson baseline to catch an importer that accidentally attaches an entry to its neighbour.

| Bài | 1 | 2 | 3 | 5 | 7 | 8 | 9 | 11 | 12 | 13 | 14 | 16 | 17 | 18 | 20 | 21 | 22 | 24 | 25 | 28 | 29 | 31 | 33 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Entries | 19 | 33 | 34 | 19 | 19 | 19 | 20 | 20 | 34 | 20 | 20 | 20 | 35 | 20 | 20 | 33 | 33 | 20 | 20 | 35 | 23 | 20 | 22 |

## 2. What each page does

| Page | First useful action | Content in reading order |
|---|---|---|
| Home `/` | **Open the handbook**. **Challenge yourself** is also available immediately. | Class header → title and interactive Vietnam map → scroll-driven preview of Lesson 18 → link to that lesson → school footer. |
| Handbook `/handbook/` | Search for a word, select a lesson, or resume the last entry. | Class header → search, lesson index and view switch → bilingual lesson heading → book or flashcard → previous/next controls → school footer. |
| Challenge yourself `/challenge/` | **Start practice** or **Continue practice**. | Class header → practice introduction, active question or results → Wayground practice area → school footer. |

Every page has working Home, Handbook and Challenge yourself links. Use a regular link for cross-page navigation so opening in a new tab, refreshing and using Back work normally. At phone widths use a two-row header if needed. The two study destinations should stay visible without a menu.

## 3. Visual specification

**Composition.** Give the home cover room for three discernible shapes at a glance — title, white Vietnam silhouette, and the ragged outer edge of a map clipping. Keep decorative pieces far enough away that the Mekong Delta and the northern edge of the country read clearly. Use one small globe or archival print fragment near the lower margin as a nod to the class cover. Keep school and class logos out of the collage itself.

| Role | Specification |
|---|---|
| Paper, ink, plant shapes, ochre, grey-green | The five dominant colours sampled from `3.png` are `#EEE0CA`, `#60311B`, `#CDD4B2`, `#BE9964` and `#ADAC9D`. Use the brown for display and body text. Use sage and ochre for broad fields and printed details. Use white for the land layer and a dark enough brown-grey for province lines. Verify final foreground/background pairs with a contrast checker. |
| Display, reading and IPA | Start with Bricolage Grotesque 600/700 for the cover and chapter heads, Source Sans 3 for labels and reading text, and an IPA-capable fallback such as system serif. Self-host needed font subsets and weights. Inspect *Một số hình thức tổ chức lãnh thổ công nghiệp* and */əˌɡlɒm.əˈreɪ.ʃən/* in the actual fonts before fixing the line heights. |
| Type sizes | Desktop cover 76–116 px, mobile 48–62 px, lesson title 32–60 px, entry term 26–38 px, body 17–20 px, controls 16 px, secondary print labels 13–14 px. Implement with rem and fluid clamps. Give Vietnamese body text about 1.55 line height. Ordinary paragraphs should fit within about 65 characters per line. |
| Grid | Maximum main width 1480 px. Outer gutter 5–6vw on desktop, 24 px on tablet and 18–20 px on phone. Work on a 4/8 px spacing scale. A reader spread can reach 1040 px plus its index. Controls have a minimum 44 × 44 px hit area. |
| Finish | Paper grain is a small repeating image or subtle local texture. Keep it faint. Use one fine ink rule between entries, a narrow shadow under lifted sheets and clear focus rings. Buttons use the ink/paper palette. Reserve fully rounded shapes for the two-position reading switch. |

**Desktop cover at 1440 × 900.** Allow about 76 px for the header. In a twelve-column grid, set the title and actions in columns 1–5 and the folded map sheet in columns 6–12. The silhouette is the largest individual image, approximately 500–620 px tall. Set *Geography* above *Vocabulary Handbook*. Place the short line “A bilingual field guide to Grade 12 geography.” below, followed by the handbook action. Put the map’s reveal control in its lower margin. Let the next sheet just appear near the fold when space permits. The complete title and primary action should fit on a 1366 × 768 laptop.

**Phone cover at 390 × 844.** Header, heading, primary link, map, then preview. Keep the map roughly 320–380 px tall at this size. Give the white silhouette a quiet sage field and isolate its edges from the title. The map control sits below the artwork, reachable with a thumb. On a 320 px screen the school name and the longest vocabulary entry may wrap naturally. Preserve the diacritics and the full text.

**Visual checkpoint before full implementation.** Make one desktop cover composition, one phone cover and one Lesson 18 spread/card pair from actual content. Use the sources above for both logos and both map layers. Record the selected composition for the remaining sessions. Check that a student can read the headword, recognise the silhouette at rest and reach the handbook when the images are still loading.

## 4. Vietnam map and liquid reveal

### Prepare registered artwork

1. Use the 34 first-level features from the pinned GeoVN input. The inspected file has stable province codes and Polygon/MultiPolygon geometry. Its overall bounds are approximately 102.14–117.83° E and 7.18–23.39° N. The full extent includes offshore features. Record the revision and source terms alongside the derived assets. [Pinned boundary file](https://github.com/truongdinh018/GeoVN/blob/766b6bed79bba92a62e37c52f1f91e8294c7c467/data/provinces.geojson) · [Upstream GIS documentation](https://github.com/thanglequoc/vietnamese-provinces-database/blob/master/docs/gis/README.md)
2. Use a mainland and nearshore frame with west **101.8**, south **7.9**, east **110.0**, north **23.6** degrees for the large map. Preserve offshore geometry in two labelled inset panels, **Hoàng Sa** and **Trường Sa**. For this pinned input, inspect detached components east of the main frame belonging to Đà Nẵng and Khánh Hòa respectively. Derive each inset’s extent from its actual features plus 5% padding. Keep holes and small islands. Use the same source for coastlines and province lines. A change of map edition calls for repeating this inspection.
3. Use a geographic lon/lat projection for all derived layers. In a given frame, map longitude to `W × (lon − west)/(east − west)` and latitude to `H × (north − lat)/(north − south)`. For the main working asset use **820 × 1570** units. For an inset choose pixel dimensions proportional to its longitude/latitude extent. If the final art is scaled or rotated, transform the whole frame as one object. Put its caption outside that transform.
4. Request NASA’s Blue Marble colour mosaic with WMS 1.1.1, `SRS=EPSG:4326`, `LAYERS=BlueMarble_NextGeneration`, `STYLES=`, `FORMAT=image/jpeg`, and the same ordered bbox. A **320 × 614** request for the main frame returned a JPEG during planning. Use the larger working dimensions for the production request, and fetch matching crops for the insets. Inspect an actual decoded image to reject a blank response or an unexpected error document. Export a local colour WebP with enough detail for the hero. Credit NASA Blue Marble as a satellite mosaic. [Verified sample request](https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=BlueMarble_NextGeneration&STYLES=&SRS=EPSG:4326&BBOX=101.8,7.9,110.0,23.6&WIDTH=320&HEIGHT=614&FORMAT=image/jpeg) · [NASA imagery documentation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/) · [GIBS access guide](https://nasa-gibs.github.io/gibs-api-docs/access-basics/)
5. Produce SVG paths offline from the data. Resolve shared edges once if simplifying; an outline should neither double in weight at a province boundary nor develop white cracks. Preserve rings with the even-odd fill rule. Export a small manifest with frame bboxes, viewBoxes, source revision and image dimensions. Place each frame’s white province artwork, outer land clip and raster under the same SVG coordinates. It should remain aligned at every screen ratio. Only the build process needs the geographic source data.
6. Validate by slowly bringing the reveal across three recognisable coastal features, including the Gulf of Tonkin coast and the Mekong Delta. Verify the north–south orientation, nearshore islands, both inset labels and province seams. Judge alignment against the native satellite resolution. A systematic offset or an independent `object-fit: cover` crop is a defect. Keep a source credit beside the map or in the footer.

### Implement the interaction

| State | Visible result and control |
|---|---|
| Rest | White land, fine province borders, a soft shadow against the paper. A visible **Show satellite** button and one short pointer hint, “Move across the map to reveal the terrain.” On touch, use “Tap the map to reveal the terrain.” |
| Fine pointer over the map | Reveal the full-colour raster inside a moving liquid aperture, clipped a second time to land. About 65–95 CSS px radius at desktop size. The paper and province strokes remain visible outside the aperture. Moving over sea reveals the paper field there. |
| Move quickly, reverse, leave | A leading point tracks the pointer and a second point trails it. Stretch the aperture slightly along their direction of travel and let it settle rounder when the pointer rests. On leave, contract it in about 180 ms. Re-entering resumes from the current shape. |
| Touch | A tap places the aperture until the next tap. A vertical pan scrolls the page naturally. Treat a pointer displacement above roughly 10 CSS px as a pan, and ignore its release as a tap. The full-layer control also works on touch. |
| Full satellite | **Show satellite** reveals the entire registered raster, including the two insets. Its counterpart **Show province map** restores the white layout. Use a normal keyboard-operable button, consistently named for its next action. |
| Reduced motion or load failure | Reduced motion uses an instant layer switch or short dissolve. If a raster fails, the white map, source caption, handbook link and page navigation remain usable. Only offer the full reveal when its assets are ready. |

**Rendering recipe.** Use one inline SVG coordinate system per geographic frame. Draw the white province group first, then a colour image clipped to the land and masked by the liquid aperture. This stacking order looks like a hole in the paper and keeps the province borders out of the revealed patch. In full view bypass only the aperture mask. Convert `clientX/clientY` to SVG user space with the inverse screen transformation matrix. Apply the same conversion to the radius so it feels consistent at different sizes.

For a low-cost implementation, use a closed smooth path through 12–16 radial points, a small elongation towards the trailing point, and frame-time-aware easing. Cap elongation at about one-third of the radius. Keep one animation frame in flight and stop requesting frames when settled, offscreen or hidden. Retain the browser cursor. Avoid an always-running full-screen simulation. A failed network request during preparation can be retried from the cited source; a decorative hand-drawn outline or a generated terrain image would give students the wrong map.

## 5. Scroll choreography

The home page should feel like moving around a geography desk. The visitor scrolls normally, but what they see can travel diagonally, turn like paper and resolve into a card. Put the largest movement in one short sequence. The reader and quiz need steady text while students are learning.

| Beat | Desktop movement | Phone and short-window treatment |
|---|---|---|
| **Cover clears the desk** | During the first 420 px of normal scroll, ease a background map scrap about 40 px left and 18 px down. Rotate its exposed corner from −3° towards 0°. The foreground title scrolls with the document. The registered Vietnam sheet stays intact. | Keep the responsive title and map in flow. Let one margin scrap slide up to 14 px sideways. |
| **A lesson opens** | As the next section arrives, a broad printed sheet settles flat. The first composition is Bài 18 with its sage botanical margin. A folio tab and the edge of the next sheet suggest travel to the right. | Stack three readable sheets with a slight alternating left/right offset. As each enters, its decorative margin unfolds laterally. |
| **The camera crosses the spread** | Vertical scroll carries the view horizontally to the *Agglomeration* entry. The outgoing sheet turns up to 4°, casts a narrow edge shadow, and exposes the example about Ho Chi Minh City. Keep the incoming text flat once it reaches the reading position. | Leave the actual paragraph still. Bring in an ochre rule from the side and straighten its sheet corner through at most 3°. |
| **A word becomes a card** | Travel across the second seam. The margin recedes and the printed *Agglomeration* word moves to the card position. The last composition shows the front of a flashcard. A persistent **Study lesson 18** link below the sequence opens the real reader at that word. | Let the card lift a few pixels from the last sheet. The action follows in normal flow. |

**Desktop implementation.** Enable the pinned version at a proposed minimum of 960 px wide and 650 px high, with normal motion enabled. Put three viewport-width panels in a single clipped stage. Make the stage sticky at the top while its containing section scrolls past. Measure stage width `W` and height `H` after layout; start with `H = min(84svh, 820px)`. Give the section height `H + 2 × min(0.72 × W, 0.85 × H)`. This ties the scroll distance to the actual device.

Compute `p = clamp(-sectionRect.top / (sectionHeight - H), 0, 1)`. Set horizontal camera stops to `0, -W, -2W`. Hold the opener from 0–12%, travel to the term from 12–42%, hold it from 42–57%, travel to the card from 57–87%, then hold until 100%. Smooth each travel with `t*t*(3 - 2*t)`. During each crossing give the outgoing paper a maximum 20 px diagonal offset and the small rotation above. Keep container edges sealed throughout. Read the same progress while scrolling back up. The exact same scroll position should reproduce the exact same composition.

Use passive scroll observation and at most one render per animation frame. Measure again on resize, orientation change and font readiness. Keep the three panels in semantic reading order. Keep links outside translated offscreen panels. Provide a focus-visible **Skip lesson preview** link before the sticky stage and a real destination immediately after it. Preserve wheel, trackpad, touch, Space, Page Down, Home, End and scrollbar behaviour. The artwork must never intercept them to enforce slide snapping.

**Reduced motion, zoom and slow devices.** Render three ordinary figures in flow, with the same content and destination. Disable pinning, parallax, paper rotation and shared-element flight under reduced motion. Leave this static layout as the baseline when script or the motion enhancement fails. On handbook and quiz pages use brief state transitions only. Students should be able to reread a definition without moving scenery.

## 6. Content import, lookup and links

Use a deterministic build-time importer for the manuscript. This is the single source for both handbook views and all review links. Keep source wording intact, including differences such as the lesson title *Urbanisation* and the headword *Urbanization*.

| Record | Required fields and examples |
|---|---|
| Lesson | `number` as the actual Bài number, `titleEn`, `titleVi`, `starred`, and source-ordered `entries[]`. Extract a trailing ★ into metadata and show it with the lesson title. Preserve its meaning as an original manuscript marker. |
| Entry | `id`, `term`, `ipa`, `partOfSpeech`, `definitionEn`, `meaningVi`, `exampleEn`, `exampleVi`. Use IDs of the form `l18-agglomeration`, scoped to the lesson. Make collisions an import error with a line number. |
| Quiz item | `id`, `entryId`, `question`, `choices` containing four different strings, zero-based integer `answer`, and `explanation`. Validate every `entryId` against the imported manuscript. |
| Future Wayground activity | `title` and an absolute HTTPS `url`. Start with an empty list. Render ordinary links when the class supplies real destinations. |

**Parser.** Read UTF-8 with optional BOM and either newline convention. Detect each `## **Bài …**` heading and the following italic Vietnamese lesson title. For each ✱ entry, read the bold headword, slash-delimited IPA and italic parenthesised part of speech. In order, consume the definition, arrow-prefixed Vietnamese meaning, English example and arrow-prefixed translation. Recognise blank separators and unwrap only the expected Markdown notation. For example, `noun \[plural\]` displays as `noun [plural]`. Preserve Unicode punctuation, intentional Markdown emphasis as text meaning, Vietnamese accents and IPA marks. Render plain text through safe text nodes. Report source file, lesson and line for unknown nonblank fragments, incomplete records or duplicates. Never silently drop a term. Regeneration should yield identical order and IDs on a second run.

**Navigation.** A shareable destination looks like `/handbook/?lesson=18&entry=l18-agglomeration&view=cards`. Accept `book` and `cards`. Order of precedence is valid explicit URL, valid saved position, first entry of Bài 1 in Book. For a valid supplied lesson with an invalid entry, open that lesson’s first entry. When explicit parameters belong to different lessons, honour the lesson. A selected search result writes a navigable history entry. Routine paging and switching view replace the current URL so Back returns to the previous destination. Respond to browser history traversal.

**Search.** Index the headword and Vietnamese meaning, and group results by lesson in manuscript order. Compare folded text using lowercase, Unicode decomposition, removal of combining marks, and an explicit `đ → d` mapping. Preserve the original strings for display. Prefer exact headword matches, then prefix, then substring matches across the two fields. A result shows headword, meaning and Bài number. For `hai quan`, the results include *Customs* in Bài 18. Empty input restores the reader; an unmatched query shows “No matching terms.” with a **Clear search** action. Use a labelled search input and a list of real result links. Selecting one lands on the exact term in the current view and clears the results.

## 7. The handbook

**Desktop.** Put a roughly 220 px lesson index beside an open spread. The index contains the real Bài numbers and titles and marks the selected lesson with visible text styling and an accessible current state. Above the spread put the search control and the labelled **Book / Flashcards** switch. Below about 1000 px, move the index to a labelled lesson picker. Render two facing leaves when the actual reading area is at least 720 px wide. Use a single leaf below that size. A wide screen with large text may therefore use the single-leaf layout.

**Book.** One vocabulary entry per leaf. Give the word, IPA and part of speech the top position. Below a rule, place the English definition, Vietnamese meaning, English example and Vietnamese example in that order. Mark Vietnamese text with `lang="vi"`. Use source boundaries when emphasising a term inside its example. With a two-leaf spread, focus, tap or click on a leaf makes its entry the current one. Show a discreet active page tab. The first leaf in a newly opened spread is the default unless a deep link or search selected its neighbour. Previous/Next spread advances by two on desktop and one on a single leaf. At the final odd entry leave the second leaf as plain paper. At the ends provide explicit lesson navigation using the next or previous actual Bài number.

**Flashcards.** The front displays the current word, IPA and part of speech with **Reveal answer**. The back adds the definition, Vietnamese meaning and bilingual example with a **Show word** action. Keep **Previous term**, **Next term** and the position, for example “4 of 20”, outside the moving card. Direct navigation to another term starts it face up on the word side. Size the card for its content, including long examples and large text. If swipe navigation is implemented, require a predominantly horizontal gesture and keep the visible navigation controls.

**Switch mechanics.**

1. Keep one canonical `lessonNumber + entryId + view` state. The last page in a paginated spread and the back of a flashcard are presentation details. Changing views or screen size preserves the selected term. A student on *Customs*, the second leaf of Lesson 18’s opening spread, should get the *Customs* card.
2. Style a labelled pair of native radios as a track with a sliding thumb. Both labels are clickable. Tab enters the group and arrow keys select the mode. Support a drag on the track with pointer capture, thumb progress clamped to 0–1, and release selecting the nearer endpoint. Allow vertical touch scrolling. A cancelled drag returns to the committed state. Prevent a synthetic click after a completed drag from selecting twice.
3. Animate the **same headword** between its measured old and new rectangles. For a measured transform, capture the old rectangle, place the target layout, measure the new one and animate a temporary visual copy between them. Mark the copy decorative. Keep one accessible current view and preserve focus on the switch. Prefer translating the word over scaling it aggressively; resolve to crisp live type at rest.
4. Aim for a 280–420 ms settle. In the first third, the inactive leaf and its contents soften away. The active sheet narrows towards the card. The term reaches its final position as the card controls appear. On a reversal, capture the currently painted position, cancel obsolete animation work and retarget from that position. Input remains responsive during the change. Clear old animation copies on finish, cancellation, navigation or resize.
5. With reduced motion, update the selected radio, term and layout together, with an optional dissolve under 100 ms. Save valid position and view to versioned local storage after a committed change. On storage denial, continue in memory. Returning from a quiz review link must favour its explicit term over the saved position.

**Reference walkthrough.** Open Bài 18. The first two entries read *Agglomeration* and *Customs*. Select *Customs*, switch to cards, reveal *Hải quan*, advance to *Economic zone*, then switch back. The reader should open the spread containing *Economic zone*. The next English example names Nghi Son Economic Zone in Thanh Hoa. Repeat at phone width, with rapid reversals and using only the keyboard.

## 8. Challenge yourself

Use one fixed, authored bank of **200 questions** for the first release. Each attempt draws **40 questions at random** from the bank and keeps that selection for the whole attempt, so a refresh or Back does not reshuffle it. Each question has four plausible options, one defensible answer and a short explanation immediately after the student commits an answer. English is the default question language. Keep the language accessible to Grade 12 ESL learners. A Vietnamese word may appear where translation is the skill being tested. Use the handbook to settle the answer and avoid questions that depend on current population figures or political interpretation.

**Authoring blueprint.** The bank spans all 24 lessons; the twenty targets below are the anchor entries each new question should stay close to. Write fresh questions, alternating short applications and vocabulary recognition, and vary the correct position across the four options. Interleave the groups in the published order.

| Area | Five target entries and task angles |
|---|---|
| Physical geography | Bài 1 *Archipelago* — identify a group of islands. Bài 2 *Tributary* — name a river that feeds a larger river. Bài 2 *Windward* — identify the slope facing incoming wind. Bài 3 *Rain shadow* — recognise the drier area beyond a mountain. Bài 5 *Conservation* — identify an action protecting a natural resource. |
| Population and settlement | Bài 7 *Census* — recognise a national population count. Bài 7 *Population density* — select the measure for people per unit area. Bài 8 *Underemployment* — distinguish too few hours of work from having no work. Bài 9 *Commuter* — name a person travelling regularly to work. Bài 9 *Urban sprawl* — identify outward city growth. |
| Economic activity | Bài 12 *Crop rotation* — identify a sequence of different crops. Bài 13 *Aquaculture* — recognise managed aquatic farming. Bài 18 *Customs* — identify the office checking exported goods. Bài 21 *Multimodal transport* — recognise a shipment using two modes. Bài 22 *Trade surplus* — compare exports and imports. |
| Regions of Vietnam | Bài 24 *Terraced field* — recognise cultivation on stepped slopes. Bài 25 *Dyke* — choose the structure protecting a delta from floods. Bài 28 *Drip irrigation* — select the water-saving delivery method. Bài 31 *Saltwater intrusion* — identify sea water entering a freshwater reach. Bài 33 *Coral reef* — identify a marine feature from its description. |

**Worked item.** “A parcel travels by rail to a seaport and then continues by ship. Which term describes this journey?” Options can be *Inland waterway*, *Multimodal transport*, *High-speed rail* and *Air freight*. Correct index **1**. Feedback can read “The shipment uses two modes of transport, rail and sea. Moving goods by more than one mode is multimodal transport.” Its review target is `l21-multimodal-transport`. Across the bank, vary the correct position and check distractors for ambiguity. Avoid giving away the answer through a grammatical mismatch.

| Practice state | Behaviour |
|---|---|
| Introduction | “40 questions, drawn from a bank of 200” and “Get an explanation after every answer.” **Start practice** draws 40 questions at random and opens question 1. No timer. |
| Awaiting answer | Show “Question n of 40”, the question as a heading and four answer buttons. The student may read or keyboard-focus every option. Activating an option commits it once. A **Previous question** control is available whenever the student is past the first question. |
| Feedback | Retain the selected answer. Visibly identify both the chosen answer and the correct one if they differ. Use text and an icon as well as colour. Announce the short explanation in a polite live region. **Next question** advances on demand; **Previous question** steps back to an answered question without losing committed answers. On question 40 use **See results**. Repeated taps and refreshes cannot award extra points. |
| Results | Show “x of 40 correct”, the points earned out of the maximum, the percentage and a performance band. For each miss, show the question, chosen answer, correct answer, explanation and a link to its exact handbook entry in Book view. For a perfect score, show a short completion message. All results have **Practise again** (a fresh random 40) and **Review answers** (return to the last question and step back through the set). |
| Leave and return | Store bank revision, the 40 selected question IDs, answers by stable question ID, current index and stage in session storage. Rehydrate valid state on refresh or Back, including an answered question before Next and the exact selection. A review link can open in the same tab without losing results. A fresh attempt clears prior choices and draws a new 40. A mismatched bank revision or invalid state starts a new attempt. Derive the score from committed answers. |
| Wayground | Below the main practice experience, show **Wayground practice** and “Additional practice links will appear here.” Render this as plain text while the resource list is empty. Adding a valid HTTPS title/URL pair replaces the empty message with a working link. |

## 9. Architecture and file responsibilities

The inspected workspace has four source assets and no application scaffold. Use a static, multi-page Vite project with TypeScript, semantic HTML and CSS under `atlas/`. Each route has its own HTML document and imports only its feature entry point. This allows direct links to lessons and keeps the home animation code out of the quiz. All learning content and prepared artwork can ship locally. The practice flow needs no account, API, database or live map service. Use the installed Vite version’s documented multi-page entry configuration and keep its package lockfile. [Vite multi-page build guide](https://vite.dev/guide/build.html#multi-page-app)

| Suggested path under `atlas/` | Owner and contract |
|---|---|
| `index.html`, `handbook/index.html`, `challenge/index.html` | Route shells with page titles, main landmark and correct entry script. The home title and navigation should render before motion initialises. |
| `src/shared/`, `src/styles/tokens.css`, `src/styles/base.css` | Shared header, footer, focus treatment, storage wrappers, link construction and design variables. Feature styles are scoped per page. Use a base-aware URL helper for assets and routes so a subdirectory deployment works. |
| `scripts/import-handbook.mjs`, `src/data/generated/` | Importer owns generated lesson JSON, a small lesson index, and a tiny Lesson 18 preview derived from the same source entry. Only the reader loads the full vocabulary set. Make import a prerequisite of dev and production builds. |
| `scripts/prepare-map.*`, `src/home/`, `public/assets/map/` | Reproducible asset preparation, map manifest, local satellite rasters, province geometry, pointer interaction, cover and scroll sequence. Keep the expensive preparation command separate from normal builds. |
| `public/assets/brand/`, `public/assets/fonts/`, `public/assets/paper/`, `ASSET-SOURCES.md` | Local derivatives and credits. List source filename/URL, provider, edition or revision, processing and usage terms for shipped assets. Keep school and class colours intact. |
| `src/handbook/` | Reader state, query resolution, lesson picker, search, book, card, slider and measured transition. Expose one navigation action for changing the current term so deep links, search and pagination agree. |
| `src/data/quiz.json`, `src/data/wayground.json`, `src/challenge/` | Validated question bank, empty activity list, question renderer, attempt state and results. If the earlier Kilo prompt already produced `atlas/quiz-bank.js`, reuse its questions. Convert its lesson/term references to entry IDs once and keep the JSON as the single runtime bank. |
| `scripts/validate-content.mjs`, `tests/` | Content reconciliation and focused regression checks for the parser, deep links, quiz scoring and the two signature interactions. Use browser tests for visible behaviour; cover pure state changes without a browser. |

**Run contract for the eventual build.** From the workspace root, support `npm --prefix atlas run dev`, `npm --prefix atlas run validate:content`, `npm --prefix atlas run typecheck`, `npm --prefix atlas run build` and `npm --prefix atlas run preview`. Expose any added test suite through `npm --prefix atlas test`. Build output goes in `atlas/dist/` with three working HTML entry points. A production build should work from local prepared assets after dependency installation. The source manuscript stays at its existing path. Delivery in this brief ends with a verified local build; choose a hosting destination separately if the class asks for publication.

**Runtime boundaries.** Query parameters, restored state and future resource links enter through small validation functions. Use `textContent` or the framework’s escaped rendering equivalent for the manuscript and feedback. Limit all storage to reading position and the practice attempt. If persistence is unavailable, keep the current session usable. Do not load class project materials beyond the identified logo.

## 10. Verification and definition of done

These are proposed checks for implementation. The plan itself was prepared through source inspection. Capture evidence for checks actually run, especially the transitions where a DOM assertion cannot establish visual quality.

| Surface | Pass condition |
|---|---|
| Source integrity | Report each of the 24 lesson counts from §1, 574 unique entry IDs and every required field. Inspect the first and last entry, a starred lesson, the escaped plural tag, a long Vietnamese example, and Lesson 18 against the original. Every quiz item resolves to one real lesson entry. |
| Home and identity | The hero opens white with a recognisable Vietnam silhouette and internal borders. The colour reveal is actual local satellite imagery. Compare the two institutional marks to their originals. Check the exact credits and ensure no teacher byline appears in live copy or in a reused image crop. |
| Map geometry and input | Check north, centre and south at desktop, then resize and repeat. The aperture tracks the pointer even after page scroll. Sea outside the land clip stays paper-coloured. Full reveal and restore work with keyboard and touch. Drag vertically over the map on a phone and verify normal scrolling. Simulate a failed raster and open the handbook from the same page. |
| Scroll sequence | At about 25% progress the camera is moving sideways between opener and entry. At 50% the bilingual entry is steady and readable. At 75% the card transition is under way. Reverse scroll and verify the same poses. Scroll beyond the section in both directions; resize mid-scene; use Page Down, End and the skip link. Reduced motion produces three fully readable figures. |
| Reader | Check 2-page, 1-page, first, last and odd spreads. Search `hai quan`. Switch to cards from the second leaf, reveal, advance, return to Book. Try a rapid double reversal, a cancelled slider drag, reload, Back, a mismatched lesson/entry and disabled storage. Every path should end on the expected term with usable keyboard focus. |
| Practice | Complete attempts scoring 0/20, 20/20 and a mixed score. Repeated activation cannot add points; feedback appears before Next. Reload during feedback and on results. Open a missed term and return. Retake starts at question 1. The empty Wayground section has no dead button. Exercise a temporary valid resource fixture and verify its link, then restore the empty data. |
| Responsive and accessible | Inspect 320 × 720, 390 × 844, 768 × 1024, 1024 × 768 and 1440 × 900. Include 200% zoom, keyboard-only navigation, reduced motion, touch input and a screen-reader spot check of search, mode change and quiz feedback. Check that no text is clipped, no page gains accidental horizontal scrolling, and the paper art never hides a control. Test a Chromium browser and, where available, phone Safari or WebKit. Identify simulated devices in the report. |
| Loading and performance | Reserve map and logo dimensions. Optimise responsive images and self-hosted fonts. Aim for the initial home transfer under 1 MB compressed and initial route JavaScript under 100 KB gzip. Lazy-load media below the fold. Trace a scroll and a reveal on a throttled mobile profile; investigate repeated layout reads, animation continuing offscreen, and noticeable stalls. Treat numeric budgets as design targets and record the measured results. |
| Production handoff | Serve the production build. Load all three routes directly, follow a handbook deep link, reload it, and inspect the network and console for missing assets and errors. Provide desktop and phone screenshots of the cover, the reader in both modes and quiz feedback. A short recording of forward/reverse scroll and a mid-transition slider reversal is the best motion evidence. Close temporary servers after checks. |

**Highest-risk mistakes to catch early.** A beautifully painted satellite crop can still be shifted geographically; compare the two layers before polishing the cursor. A convincing card animation can conceal that it reset to the first word; test the second leaf first. A pinned layout can work on a mouse and trap a phone; test native scrolling before adding paper effects. Missing Vietnamese glyphs may only appear after the web fonts finish loading; wait for them before inspecting the actual lesson.

## 11. Model assignments and execution packets

Open the project at `D:/Projects/gỡ địa/`. Paste each packet into a session using its assigned model. Luna or Flash can run in Kilo. Sol takes the complex visual, geographic and interaction work. Each session must read this plan and inspect the current files before editing.

| Order | Packet | Model | Handoff |
|---|---|---|---|
| 1 | Foundation and reference layouts | Luna or Flash | Supply route entry points, mounting elements and desktop/mobile reference layouts. |
| 2 | Handbook import and links | Luna or Flash | Supply generated data, validation output, typed access and deep-link contract. Sol reviews the importer if validation or source fidelity fails. |
| 3 | Brand and geographic assets | Sol | Supply registered vector/raster assets and coastal alignment evidence before the hero is built. |
| 4 | Question bank | Luna or Flash | Supply 20 validated items and their handbook entry IDs. |
| 5 | Reader, flashcards and search | Sol | Supply the working reader and evidence that the second selected leaf survives a mode change. |
| 6 | Home map and scrolling | Sol | Supply the reveal and scroll sequence with desktop, touch and reduced-motion evidence. |
| 7A | Independent practice | Luna or Flash | Supply the quiz flow and its checks for Sol's integration review. |
| 7B | Final integration and review | Sol | Review the complete experience, fix cross-page issues and deliver verification evidence. |

For a single sequence, run packets 1, 2, 3, 4, 5, 6, 7A and 7B in that order. Packet 3 may start after packet 1. Packets 4 and 5 require packet 2. Packet 6 requires packets 2 and 3. Packet 7A requires packets 2 and 4. Packet 7B requires all previous work. Independent sessions may overlap only when they own separate files. Integrate their outputs before starting a dependent packet.

Each session reports changed files, commands and results, unresolved issues, and the exact interfaces the next session needs. Keep other sessions' changes. Sol reviews the reference layouts during packet 6 and reviews the question bank for ambiguous answers and broken entry links during packet 7B.

### Packet 1 — Foundation and reference layouts — Luna or Flash

> In D:/Projects/gỡ địa, read IMPLEMENTATION-PLAN.md §§1–3 and 9–11 and inspect 1.png, 2.png and 3.png. Own the atlas/ scaffold, shared shell, route entry documents, tokens, base styles and asset folders. Set up the three static Vite/TypeScript entry points and the run contract incrementally as their owners add features. Prepare the desktop and phone cover compositions and the Bài 18 book/card layout using the exact real content from the source. Keep a development-only visual reference for the later passes. Set visible credits to A9K56 and Foreign Language Specialized School. Leave feature implementation to its assigned packet. Verify route navigation, font glyphs, responsive hierarchy and production entry discovery. Hand off the exact entry script and mounting element for each route.

### Packet 2 — Handbook import and links — Luna or Flash

> In D:/Projects/gỡ địa, read IMPLEMENTATION-PLAN.md §§1, 6, 9 and 10. Own atlas/scripts/import-handbook.mjs, content validation, generated lesson data, the shared content types and the handbook URL helper. Parse the actual UTF-8 manuscript preserving every source field. Generate the full data and a small home preview from Bài 18. Reconcile all per-lesson counts, validate unique IDs and report malformed input with its source line. Run the importer twice and compare output. Expose typed access by lesson and entry ID. Give the reader and quiz packets the exact imports and a working deep link to l18-agglomeration.

### Packet 3 — Brand and geographic assets — Sol

> In D:/Projects/gỡ địa, read IMPLEMENTATION-PLAN.md §§1, 3, 4, 9 and 10. Own the prepared brand/map assets, geographic preparation script, map manifest and asset credits. Export the class koi logo from the specified transparent PNG and the official school crest from the cited endpoint. Use the pinned 34-feature dataset and the NASA imagery request. Prepare the mainland and both offshore insets with one registered vector/raster coordinate system per frame. Retain all 34 source identifiers. Show an overlay of coastline and imagery at three mainland positions and inspect the two insets. Report actual file paths, dimensions, transfer sizes, source credits and the land clip data needed by the hero developer.

### Packet 4 — Question bank — Luna or Flash

> In D:/Projects/gỡ địa, read IMPLEMENTATION-PLAN.md §§6, 8 and 9 plus the relevant entries in G12 Geography Vocabulary Handbook.md. Own only atlas/src/data/quiz.json and atlas/src/data/wayground.json. Author a bank of 200 original four-option questions spanning all 24 lessons, keeping each item close to a real source entry. Include immediate explanatory feedback and the exact source entry ID. Vary answer positions across the four options. If atlas/quiz-bank.js exists from the earlier prompt, reconcile and reuse its suitable items. Check every option set for one defensible answer. Leave Wayground as an empty array. Report topic distribution, count of validated entry links and any item whose wording needed correction.

### Packet 5 — Reader, flashcards and search — Sol

> In D:/Projects/gỡ địa, read IMPLEMENTATION-PLAN.md §§3, 6, 7, 9 and 10. Own atlas/src/handbook/, its route styles and its feature tests. Consume the generated dataset and link helper from packet 2. Implement the responsive spreads, real Bài index, accent-insensitive search, same-entry Book/Flashcards slider, reversible measured headword motion, saved position and reduced-motion presentation. Use Bài 18 and the second-leaf walkthrough to establish the behaviour before styling all states. Verify typing, keyboard, drag cancellation, rapid reversal, last odd entry, history and phone layout. Hand off a deep link and before/after evidence for the same term.

### Packet 6 — Home map and scroll direction — Sol

> In D:/Projects/gỡ địa, read IMPLEMENTATION-PLAN.md §§2–5, 9 and 10. Own atlas/src/home/, its styles and the home composition in atlas/index.html. Integrate the prepared map and logo assets, implement the pointer/touch/keyboard states, then build the three-panel Bài 18 scroll sequence with the progress stops and fallbacks in §5. Use the small generated preview from packet 2. Keep the title and CTA usable during image loading. Compare the cover at desktop and phone sizes to packet 1. Record a pointer reveal, a native forward/reverse scroll and a reduced-motion pass. Report alignment at three coastal points, which input devices were exercised and whether frames stop at rest.

### Packet 7A — Independent practice — Luna or Flash

> In D:/Projects/gỡ địa, read IMPLEMENTATION-PLAN.md §§2, 6 and 8–10. Own atlas/src/challenge/, its route styles and practice tests. Use the real 20-item bank. Implement immediate locked feedback, scoring, restore/retake, direct handbook review links and the empty/configured Wayground states. Exercise 0/20, 20/20 and a mixed attempt, including refresh and return from a review link. Report changed files, checks and results, known issues, and the integration points for Sol. Leave other feature files to their owners.

### Packet 7B — Final integration and review — Sol

> In D:/Projects/gỡ địa, read IMPLEMENTATION-PLAN.md and inspect all completed packets and their handoffs. Own cross-page integration and the final review. Check the question bank for ambiguous answers and broken entry links. Reconcile the generated handbook against the source, review the desktop and phone compositions, and verify the map alignment and reader state transitions. Run the agreed content, type, build and browser checks against the production build. Review the entire §10 matrix, inspect actual rendered screenshots and fix reproducible issues across the site. Provide the local run command, proof of the two authored motion sequences, quiz results and explicitly identified untested environments. Leave the deliverable in the workspace.
