# Trailhead UX/UI research — observation log

Status: stage 1 observations. Not a design synthesis. Not a decision to change LPA.

Access date: 2026-12-16. Method: live browser on a signed-in Trailhead session, plus computed styles from DevTools. Screenrove was configured in the repo and was not connected in this session, so these notes cite the live product only.

Verified facts are labeled **Observed**. Readings of intent are labeled **Interpretation**. LPA ideas are labeled **Hypothesis** and stay subordinate to the Fundacja Kamińskiego identity. Nothing here copies Salesforce marks, characters, copy, or color tokens into LPA.

## Pages visited

| URL | What was on screen |
| --- | --- |
| https://trailhead.salesforce.com/ | Logged-out marketing home, then the signed-in app replaced it |
| https://trailhead.salesforce.com/today | Signed-in home, “Today” |
| https://trailhead.salesforce.com/trails | Trail catalog |
| https://trailhead.salesforce.com/content/learn/trails/skill-up-for-the-future-with-trailhead | Trail overview |
| https://trailhead.salesforce.com/content/learn/modules/the-salesforce-ecosystem-quick-look | Badge overview |
| https://trailhead.salesforce.com/content/learn/modules/the-salesforce-ecosystem-quick-look/discover-the-salesforce-ecosystem | Lesson unit |
| Retired URL under `/content/learn/modules/trailhead_basics/…` | 404 |

An older module URL returned 404. That page is evidence of the error state only, not of the current lesson system.

## 1. What was actually on the signed-in home

**Observed.** Viewport used for measurement: 1440×900. The signed-in home is not the marketing page. It is an app surface named Today.

- Global chrome stays: Salesforce wordmark, product mega-nav, then a second bar: Trailhead wordmark, Today, Learn, Community, Career Growth, Certifications, Help, search.
- A navy promo strip sits under the nav. It is operational, not illustrative.
- Hero class `today-reimagined__hero`: 1361×350, padding 64px, radius 16px. Background image `hero-evening-….png`. Left illustration is a 250×250 moon (`alt`: “3D stylized moon and stars…”). Right illustration is Astro with stars, 280×310, and was outside the first screenshot crop.
- Greeting is time-of-day plus first name, white, Salesforce Sans, 40px, weight 600. Subtitle observed: “Unwind tonight by learning something new.”
- Rank chip on the hero: white pill, radius 100px, padding 4px 8px, shadow `rgba(24, 24, 24, 0.06) 0px 1px 3px 1px`. Text observed: “Scout · 0 Points”.
- Below the hero, a 240px sidebar and a 944px content column, body gap 32px, horizontal padding 32px. Sidebar nav radius 16px, same soft shadow. Active item background `#eef4ff` (`--slds-g-color-brand-base-95`), left accent visible in the screenshot. Items are 48px tall.
- Content stack observed, top to bottom: personalize card with a small circular Astro portrait; “My Learning” goal field with suggestion chips; “My Progress”; “Activity Streak”; “Learn by Product”; “Recommended to Me”.
- My Progress: rank badge (pine-tree Scout mark), three stats “0 BADGES / 0 POINTS / 0 SUPERBADGES”, then “Earn 1 more badge and 200 more points to reach Hiker.”
- Learn by Product: 64px product marks in white rounded tiles (Agentforce, Sales, Slack, Data 360, Tableau, and others).
- Recommendations are rows, not big illustrated cards: small mountain mark, type label “Trail”, blue title, one-line description, points such as “+1,900 Points”.
- A floating “What do you want to learn?” composer covers the bottom of the viewport. It is easy to mistake for part of the page.

**Interpretation.** The home uses illustration as a time-of-day scene and a small companion portrait. The working surface under it is mostly type, numbers, and small icons. That split is what keeps the page professional.

## 2. Visual identity measured on the page

**Observed.** Fonts in computed style:

- Display / some section titles: ITC Avant Garde, and a face reported as `AvantGarde-Demi`. Trail title on the trail page: ITC Avant Garde, 20px, weight 700, `#1e1e1e`.
- UI and body: Salesforce Sans. Lesson H1: Salesforce Sans, 28px, weight 400, line-height 36.4px, `#181818`.
- Today hero H1: Salesforce Sans, not the display face.

Brand blues read from `:root` custom properties on the marketing/app shell (SLDS tokens present on the page):

- `#032d60` brand base 20 — used for “My Progress” and “Learn by Product” headings (`rgb(3, 45, 96)`).
- `#0176d3` brand base 50 — primary buttons. Sign Up on the marketing home was `rgb(1, 118, 211)`, white text, radius 4px, weight 700, 16px.
- `#eef4ff` brand base 95 — active nav wash.
- Neutrals `#181818`, `#444`, `#fff`.

**Observed.** Primary buttons on trail and badge pages match that blue, with a white secondary button (Favorite) and a blue outline button (Add to Trailmix). Radius stays small (about 4px) on controls. Large radii (16px, pill) are reserved for the hero, sidebar, and rank chip.

**Not verified.** Exact color of the evening hero gradient was not sampled pixel by pixel. The hero is a bitmap, not a CSS gradient. Marketing-home section classes included `theme-light-blue-20` and `theme--light_gradient`, but the section elements themselves computed to transparent; the fill lives in child images.

## 3. Two illustration systems, not one

**Observed.** The same session shows two different picture languages.

1. Today home: soft 3D. Moon, stars, and Astro are volumetric, with highlights and a deep blue evening field. Product tiles are also dimensional, glossy marks.
2. Lesson unit: flat vector. One diagram, alt text “Three people representing Salesforce, partners, and customers”, rendered about 623×411 inside the column. Circular portraits, solid color discs, dotted connector, pill labels. Faces are simplified, smiles are generic, clothing is flat. No texture, no landscape, no mascot in this frame.
3. Trail and badge covers: a shield with mountains, a river, and a tree, or a circular badge (hoodie on yellow). These are emblems, not scenes.
4. 404: a single teal organic blob on a white page, short friendly sentence, one filled button and one text link. Lots of empty space. No character.

**Interpretation.** Trailhead stays recognizable because the emblem (mountain shield), the blue, and the wordmark repeat. The scenic illustration changes by surface: 3D scene on the home, emblem on the catalog card, diagram inside the lesson, abstract shape on the error. New pictures do not have to share one rendering technique. They have to share the emblem, the blue, and a job (greet, identify, explain, or soften an error).

**Not verified.** A full lesson that uses the older landscape-and-trail scenes was not opened. The 3D Astro on the right of the evening hero was measured in the DOM (280×310) and was not fully in the screenshot. Rank artwork beyond Scout was not opened. Mobile layout of Today was seen only on the first, pre-login viewport and was not re-measured after sign-in.

## 4. How pictures sit in the layout

**Observed.**

- Hero: illustration left, type right, both inside one rounded banner. The picture does not carry the task. The task starts in the cards below.
- Sidebar: icons are 24px, monochrome, next to labels. No illustration.
- Progress: one small rank emblem centered above three numbers.
- Catalog cards on `/trails`: white cards, blue title, two lines of description, no large illustration in the first row that painted. List rows lower on the page use a repeated 64px mountain mark (`trailhead-logo-white-outline.png`).
- Trail overview: a summary card on the left (emblem header, title, description, Start, Favorite, Add to Trailmix) and a step list on the right (radio, type label, title, one sentence, points).
- Lesson: prose first. The diagram arrives after the paragraph it explains. It is centered in the reading column, not a full-bleed banner.
- 404: picture and sentence sit side by side. The picture is larger than the message and does not add steps.

**Interpretation.** Illustration supports the page when it greets, identifies an object, or explains a sentence already on the page. It starts to crowd the page when a second system (the floating tutor) covers the content, and when a promo strip plus hero plus tutor all compete above the first task.

## 5. Storytelling that is structural, not a game skin

**Observed** mechanisms, and what they are made of:

- Journey words in the nav and catalog: Trail, Badge, Trailmix, points, rank names Scout and Hiker. The next step is a concrete gap: 1 badge and 200 points.
- Time-of-day greeting changes the hero picture and the subtitle. Evening copy is calm (“Unwind tonight…”), not a cheer.
- Progress is a small set of counts, not a celebration screen. The account menu also shows “Scout · 0 badges · 0 points”.
- Community is a nav item, not a feed on Today.
- Tone in the lesson is plain and direct. The 404 is the warmest line observed: “Looks like we took a wrong turn.”
- A “Woohoo!” heading exists in the accessibility tree of the trail page. It was not visible in the screenshot, so it is not treated as the main voice of that screen.

**Hypothesis for LPA.** Useful pieces, translated into trainer work rather than learning ranks:

- A calm, time-aware greeting on Pulpit, with one seasonal or monthly picture already in the Fundacja set.
- A next-step sentence tied to a real gap (missing report fields, a facility still incomplete), the way “1 more badge and 200 points” names the gap.
- Small emblems for object type (workshop, facility, report, month), repeated everywhere that object appears.
- Warm, short empty and error lines. No points, streaks, ranks, or mascots.

**Do not carry over.** Rank ladders, points, streaks, Agentblazer-style status, and a floating tutor. Those turn a work panel into a course.

## 6. UI patterns worth noticing, not copying

**Observed.**

- Two nav bars. The outer one is the company. The inner one is the product. LPA does not need the outer bar.
- Today’s local nav is four items: Home, My Learning, Recommendations, Favorites. The rest of the product lives in the global Learn menu.
- Information hierarchy on a trail: identity card, then ordered steps, then “skills you will gain”, then related products. Metadata (points, level, role) sits in a gray pill row, not in the title.
- Stats are three labeled numbers. Labels are uppercase and smaller than the figures.
- Catalog filters (Products, Objective, Levels) sit in a left column beside results. Results first showed gray skeletons, then content.
- Primary action is one blue button named Start. Secondary actions are Favorite and Add to Trailmix, equal weight with each other, below Start.

**Hypothesis.** LPA’s shell should stay with the calmer reference (Claude-like density, one nav). From Trailhead, borrow only the relationship of a summary card to a step list, and the habit of putting the next incomplete item in a sentence.

## 7. Consistency rules inferred from what repeats

**Observed constants:** wordmark, mountain emblem, brand blue for links and the one primary button, Salesforce Sans for UI, soft shadow `rgba(24, 24, 24, 0.06) 0px 1px 3px 1px` on white surfaces, 16px radius on large panels, 4px radius on buttons.

**Observed variables:** hero scene by time of day, cover art per trail or badge, diagram style inside a lesson, 3D versus flat.

**Hypothesis — rules if LPA grows its own illustration set:**

- One emblem language for object types. Scenic art only in the page header or the month graphic.
- Header art may change (month, season, empty state). UI chrome, type, and the emblem do not.
- A new picture must do one job: greet, identify, explain, or soften. If it does none of these, it does not ship.
- People, when shown, stay in the existing Fundacja register: painterly, nature, development, no mascot, no costume changes.
- Do not introduce a second rendering style (3D, flat corporate, or Salesforce-like circles) beside the current Pulpit painting.

## 8. LPA surfaces — where a picture could earn its place

These are hypotheses against the current Pulpit painting (wide banner, woman with a light, children in a gold-and-blue path, leaves). They are not screen designs.

| LPA area | Picture job | Risk |
| --- | --- | --- |
| Pulpit | Keep one header scene. Greeting and the single next gap sit on or under it. | A second illustration in “to do” or stats duplicates the header. |
| Moje warsztaty | Small emblem on the row or empty state. Header only if the list is not the task. | A scenic banner above a working table pushes the list down. |
| Placówki | Same emblem system. Incomplete facilities get a sentence, not a character. | Illustrating every facility makes the list noisy. |
| Raportowanie | Month art already exists. Use it as the report header, then the form. | Art inside the form competes with fields and errors. |
| Opłaty licencyjne | No scene. Status, amount, and the next action only. | A friendly illustration on a payment reads as unserious. |
| Mój profil | Optional small portrait treatment. No journey map. | A hero here adds nothing the trainer must do. |
| Kontakt z Fundacją | One still illustration beside the contact facts, as on the 404: picture plus short text plus one action. | A full scene with no action is decoration. |
| Grafiki miesięczne | The variable layer. Same palette, same human-and-nature register, different month motif. | A new month that changes line weight, faces, or palette breaks the set. |

## 9. Draft do and don’t

Not approved guidance. Recorded so the synthesis can accept or reject them.

**Do**

- Separate chrome from scenery. Scenery in one header. Chrome stays quiet.
- Let one picture explain one idea, placed after or beside the sentence it supports.
- Name the next real gap in one sentence.
- Repeat a small emblem so a workshop, a facility, and a report are recognizable in a list.
- Keep the Fundacja palette and the existing painterly people.

**Don’t**

- Don’t adopt Salesforce blue, Astro, the mountain shield, ranks, points, or streaks.
- Don’t put a 3D or flat-vector style next to the current Pulpit painting.
- Don’t illustrate payments, validation errors, or dense tables.
- Don’t cover the working area with a floating assistant.
- Don’t use a lesson voice (“you’ll be able to”, “skill up”) on a trainer’s work panel.

## 10. Still open before synthesis

- Favorites and My Learning as their own routes (empty states were only partly visible inside Today).
- Profile and rank ladder beyond Scout.
- A lesson whose picture is a landscape rather than a diagram.
- Mobile Today after sign-in.
- Career path and certification pages.
- Side-by-side pass against the current LPA Pulpit, workshops, and month graphics in the running panel.

No LPA code, tokens, or requirements were changed.
