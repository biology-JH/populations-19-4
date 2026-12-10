# Populations — Cambridge IGCSE Biology 0610 (19.4)

**Live lesson:** <https://populations-19-4.vercel.app/> · **Repository:** <https://github.com/biology-JH/populations-19-4>

An interactive, single-page lesson for section **19.4 Populations** of the Cambridge IGCSE Biology 0610 syllabus (2026–2028). The page follows the structure and visual language of the [`biology-JH/monohybrid_inheritance`](https://github.com/biology-JH/monohybrid_inheritance) lesson template: editorial paper-and-ink styling, a Core part followed by an Extended (Supplement) part, syllabus cards with quick checks, videos, a plenary, and a syllabus footer.

The lesson is built with plain HTML, CSS and ES modules. There is no build framework and no runtime dependency. A static build is configured for Vercel.

## What is in the lesson

The page opens with a savanna header and a locust-swarm starter with a prediction poll. The Core learning objectives (What / Why / How) come next, followed by a bilingual glossary of 12 key terms. The Core section covers all six Core statements in order, with a “Zoom out” levels-of-organisation explorer, a four-factor balance model, a playable sigmoid curve, a yeast-gradient reader, a population balance calculator, and a Core video recap. The Extended section covers Supplement statement 19.4.7 with a sorting starter, a phase-by-phase explainer, an Extended video recap, and two canvas simulations: the **Limiting Factor Lab** — a pond model with a phase-coloured growth curve, sliders for food, predation, disease and waste, five scenarios, and three challenges — and **Predator–Prey Pulse**, a savanna food-chain model with gazelles, lions, seasonal rainfall, drought, a live two-axis graph and guided “Try this” prompts. The lesson ends with an eight-question plenary quiz, a score, and a reflection.

Every syllabus card contains the official Cambridge wording, a plain-language explanation, an example, at least one image, a self-check section, and — where relevant — an interactive widget. Core cards are labelled `Core · 19.4.x`; the Supplement card is labelled `Extended (Supplement) · 19.4.7`.

## Syllabus coverage

Source: Cambridge IGCSE Biology 0610 syllabus for examination in 2026, 2027 and 2028, section 19.4. Official PDF: <https://www.cambridgeinternational.org/Images/697203-2026-2028-syllabus.pdf>.

| Code | Scope | Official statement | Where it is taught | Interactive check |
| --- | --- | --- | --- | --- |
| 19.4.1 | Core | Describe a population as a group of organisms of one species, living in the same area, at the same time. | Card 1; “Zoom out” species and population levels | Nested-level explorer |
| 19.4.2 | Core | Describe a community as all of the populations of different species in an ecosystem. | Card 2; “Zoom out” community level; Extended sorting starter | Nested-level explorer, sorting |
| 19.4.3 | Core | Describe an ecosystem as a unit containing the community of organisms and their environment, interacting together. | Card 3; “Zoom out” ecosystem level | Nested-level explorer |
| 19.4.4 | Core | Identify and state the factors affecting the rate of population growth for a population of an organism, limited to food supply, competition, predation and disease. | Card 4 | Four-factor balance model |
| 19.4.5 | Core | Identify the lag, exponential (log), stationary and death phases in the sigmoid curve of population growth for a population growing in an environment with limited resources. | Card 5; Core plenary | Playable sigmoid curve explorer |
| 19.4.6 | Core | Interpret graphs and diagrams of population growth. | Card 6; balance calculator | Yeast-gradient reader, balance calculator |
| 19.4.7 | Extended (Supplement) | Explain the factors that lead to each phase in the sigmoid curve of population growth, making reference, where appropriate, to the role of limiting factors. | Extended card 7; Extended plenary | Phase explainer, Limiting Factor Lab, final quiz |

The Core plenary checks 19.4.1–19.4.6. The final eight-question plenary tags each question with the syllabus point it checks. The interactive elements are teaching models, not exam-board statements; the official wording is always quoted separately.

## Run it locally

From the repository root:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>. The repository includes `ppt-assets`, `logo.svg` and `manus-routes.json` symlinks into `public/` so that a plain static server resolves the same paths that the Vercel build produces. No install step is required.

To produce the same `dist/` folder that Vercel uses:

```bash
bash build.sh
```

The same script is the Vercel build command. It writes a self-contained `dist/` folder.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Page shell, hero, jump navigation, static sections, video embeds, lab markup and quiz containers |
| `src/app.js` | Renders the seven syllabus cards from `data.js`, mounts widgets, initializes every section |
| `src/data.js` | Exact syllabus quotes, explanations, examples, images, glossary, phase notes, quiz questions, lab presets |
| `src/widgets.js` | All interactive logic: poll, flip cards, organisation explorer, factor model, curve explorer, yeast gradient, balance calculator, sorting, Limiting Factor Lab, Predator–Prey Pulse, hero canvas, quiz |
| `src/ui.js` | Shared helpers for escaping, number formatting, count-up animation, scroll reveals and confetti |
| `src/styles.css` | Design tokens and all component, responsive, print and reduced-motion styles |
| `public/ppt-assets/` | Diagrams adapted from the supplied teaching deck, locally stored web photographs, and the animated giraffe credit GIF |
| `public/logo.svg` | Sigmoid-curve site mark |
| `vercel.json` | Static `dist/` build command |
| `research-sources.md` | Syllabus audit, video verification, image credits and design notes |

## Video

Both embeds use the same verified topic video: **“IGCSE Biology – Populations (topic 19.4)”** by **IGBioComplete**, <https://www.youtube.com/watch?v=G70NN3aMg4o>. The Core embed is cued from 0:33 to 3:03 (populations, communities, ecosystems and growth factors). The Extended embed runs from 3:03 to the end (the sigmoid curve and limiting factors). The description identifies the video as covering Cambridge IGCSE Biology 0610/0970, Chapter 19, Topic 19.4, for exams from 2027, Core and Extended.

## Image credits

The photographs are local copies of web images selected to make the lesson more visual. They are used for non-commercial teaching. Replace any image if your school requires a different licence. The source titles are recorded in [`research-sources.md`](research-sources.md).

| File | Subject | Source title |
| --- | --- | --- |
| `hero_savanna_web.jpg` | Giraffe at a waterhole in golden savanna light | “A giraffe standing by the water at sunset” — Francesco Ungaro, Pexels (Pexels License) |
| `wildebeest_herd_web.jpg` | Wildebeest herd in savanna | “Herd of Wildebeest Running in Savannah” — Raffi Maghdessian, Fine Art America |
| `woodland_community_web.jpg` | Sunlit woodland | “Woodland Forest Stock Photos” — iStock |
| `pond_ecosystem_web.jpg` | Dragonfly on reeds at a pond | “Dragonfly Pond Stock Photos” — iStock |
| `barn_owl_web.jpg` | Barn owl in flight | “Barn Owl in Flight Stock Photos” — iStock |
| `yeast_cells_web.jpg` | *Saccharomyces* yeast cells | “Saccharomyces Yeast Cells” — Nikon MicroscopyU |
| `diseased_leaf_web.jpg` | Leaf with blight spots | “Early leaf blight disease identification, control, prevention” |
| `petri_dish_web.jpg` | Bacterial colonies on agar | “Petri Dish with Bacterial Colonies” — EurekAlert! |
| `fermentation_flask_web.jpg` | Yeast fermentation flask | “Yeast Fermentation Experiment” — Trevor Clifford Photography / Science Photo Library |

The diagrams `levels_organisation.png`, `sigmoid_labelled.png`, `sigmoid_gradient.png` and `yeast_graph.png` are adapted from the supplied `19.4-Populations.pptx` teaching deck.

The animated giraffe in the creator strip (`joyce-giraffe.gif`) was supplied by Ms. Joyce Ho and is displayed at 50 pt above the syllabus alignment box. “Created by Ms. Joyce Ho” is set at 24 px.

## Accessibility and behaviour

The page uses semantic sections and headings, visible focus styles, labelled form controls, `aria-live` feedback for interactive widgets, keyboard-operable tabs and buckets, and a `prefers-reduced-motion` mode that disables the major animations. The lab, Predator–Prey Pulse and quiz work without a mouse. The page is responsive at phone, tablet and desktop widths; dense diagrams link to a full-size image, and the mobile organisation diagram scrolls horizontally with a visible hint. Canvas scenes are labelled for assistive technology, and the visual model is always backed by text controls and explanations.

## Template lineage

Built on the structure of the [`biology-JH/monohybrid_inheritance`](https://github.com/biology-JH/monohybrid_inheritance) lesson template. The inheritance content is not reused: the subject, examples, diagrams, simulations, glossary and quiz are written for 19.4 Populations.
