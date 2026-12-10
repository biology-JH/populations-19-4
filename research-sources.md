# 19.4 Populations — source and build notes

## Official syllabus wording

Source: Cambridge IGCSE Biology 0610 syllabus for examination in 2026, 2027 and 2028, section 19.4 Populations.
Official PDF: https://www.cambridgeinternational.org/Images/697203-2026-2028-syllabus.pdf

### Core

1. Describe a population as a group of organisms of one species, living in the same area, at the same time.
2. Describe a community as all of the populations of different species in an ecosystem.
3. Describe an ecosystem as a unit containing the community of organisms and their environment, interacting together.
4. Identify and state the factors affecting the rate of population growth for a population of an organism, limited to food supply, competition, predation and disease.
5. Identify the lag, exponential (log), stationary and death phases in the sigmoid curve of population growth for a population growing in an environment with limited resources.
6. Interpret graphs and diagrams of population growth.

### Supplement (labelled Extended in this lesson)

7. Explain the factors that lead to each phase in the sigmoid curve of population growth, making reference, where appropriate, to the role of limiting factors.

## Supplied teaching deck

File: `19.4-Populations.pptx` (25 slides). It follows the same split: "Ecology Core 1–6 and Extended Supplement 7". The deck's sequence was used as the pedagogical spine:

- Starter: locust populations; why numbers rise and fall.
- Learning objectives: What / Why / How.
- Key vocabulary.
- Factors affecting growth: food supply, competition, predation, disease.
- Check: identifying communities.
- Sigmoid curve: lag, exponential, stationary, death.
- Check: labelling the curve.
- Interpreting growth graphs; gradient = rate of change.
- Yeast population illustrative data (0 h 10; 12 h 160; 24 h 1 280; 36 h 2 400; 48 h 1 800 cells per ml).
- Net population change calculation (5 000 birds; 850 births; 620 deaths; 110 immigrants; 40 emigrants → +300).
- Extended limiting factors and carrying capacity.
- Discussion: human population curve.
- Plenary.

## Video verification

Selected video: **IGCSE Biology – Populations (topic 19.4)** by **IGBioComplete**.
URL: https://www.youtube.com/watch?v=G70NN3aMg4o
oEmbed metadata verified: title "IGCSE Biology - Populations (topic 19.4)", author "igbiocomplete".
Description: Cambridge IGCSE Biology 0610/0970, Chapter 19, Topic 19.4, for exams from 2027 (core and extended).

Description timestamps:
- 0:00 Contents
- 0:33 Population, community and ecosystem
- 1:22 Factors affecting rate of population growth
- 3:03 The sigmoid curve
- 3:41 The sigmoid curve (extended)

Embed plan:
- Core video: start 33 s, end 183 s (0:33–3:03).
- Extended video: start 183 s, end 310 s (3:03–end).

A second checked video (not embedded): **19. Organisms & Their Environment (Part 2)(2/2)(Cambridge IGCSE Biology 0610 for 2026, 2027 and 2028)** by IGCSE Study Buddy, https://www.youtube.com/watch?v=uhoao1FSwR0. Its transcript covers populations from 07:04 and matches the same definitions, factors and four phases.

## Web photographs used

The supplied deck's images are small (most 400–1000 px). Higher-resolution web photographs were selected to beautify the page while keeping the lesson's original examples. The site stores local copies in `public/ppt-assets/`.

- `hero_savanna_web.jpg` — giraffe at a waterhole in golden savanna light. Source: "A giraffe standing by the water at sunset" by Francesco Ungaro, Pexels photo 26729463, https://www.pexels.com/photo/a-giraffe-standing-by-the-water-at-sunset-26729463/. Pexels License (free to use). Cropped to a 2:1 header and colour-graded locally.
- `wildebeest_herd_web.jpg` — wildebeest herd in savanna. Search result title: "Herd Of Wildebeest Running In Savannah Photograph by Raffi Maghdessian – Fine Art America" (900 × 600).
- `woodland_community_web.jpg` — sunlit woodland. Search result title: "3,829,800+ Woodland Forest Stock Photos and Royalty-Free Pictures – iStock" (612 × 382).
- `pond_ecosystem_web.jpg` — dragonfly on reeds at a pond. Search result title: "11,300+ Dragonfly Pond Stock Photos and Royalty-Free Pictures – iStock" (612 × 453).
- `barn_owl_web.jpg` — barn owl in flight. Search result title: "2,300+ Barn Owl In Flight Stock Photos and Royalty-Free Pictures – iStock" (612 × 408).
- `yeast_cells_web.jpg` — Saccharomyces yeast cells. Search result title: "Saccharomyces Yeast Cells | Nikon's MicroscopyU" (500 × 360); source site https://www.microscopyu.com.
- `diseased_leaf_web.jpg` — leaf with blight spots. Search result title: "Early leaf blight disease identification, control, prevention" (570 × 399).
- `petri_dish_web.jpg` — bacterial colonies on an agar plate. Search result title: "Petri Dish with Bacterial Colonies [IMAGE] | EurekAlert! Science News Releases" (400 × 300); source site https://www.eurekalert.org.
- `fermentation_flask_web.jpg` — yeast fermentation flask with a fermentation lock. Search result title: "Yeast Fermentation Experiment by Trevor Clifford Photography / Science Photo Library" (606 × 900).
- `joyce-giraffe.gif` — animated cartoon giraffe taking a selfie, supplied by Ms. Joyce Ho. Resized to 180 × 180 and optimized to 52 frames for the creator strip.

Keep the source credits in the repository README and the page footer. Replace any image if the school requires a different licence.

## Template

Template repository: https://github.com/biology-JH/monohybrid_inheritance (public; default branch `main`; homepage https://monohybridinheritance.vercel.app).
Observed structure: static HTML + `src/app.js` + `src/styles.css`, `public/ppt-assets`, `public/logo.svg`, `public/manus-routes.json`, `app.config.ts`, `vercel.json` (static `dist` build). Editorial palette: paper #f6f2e9, deep green #102d26, leaf #285748, coral #bd624e, gold #d6aa5c; Fraunces + DM Sans; Core part followed by Extended (Supplement) part, glossary, What/Why/How objectives, syllabus cards with quick checks, video recaps, calculator, plenary, syllabus footer.

The new lesson keeps that structure and visual language but uses a new palette accent (water/pond green), new artwork, and a much larger set of interactive components:

- Locust starter poll with a live curve preview.
- Flip-card glossary (English + 繁體中文).
- Nested levels-of-organisation explorer (species → population → community → ecosystem).
- Four-factor balance model.
- Sigmoid curve explorer with playable marker.
- Yeast gradient/tangent reader.
- Population balance calculator.
- Sorting starter for the Extended lesson.
- Phase explainer tabs.
- Limiting Factor Lab: real-time population simulation with a pond scene and phase-coloured growth curve.
- Eight-question final plenary quiz with feedback, score and confetti.
- Predator–Prey Pulse: a second canvas simulation with gazelles, lions, seasonal rainfall, drought, a live two-axis graph and guided prompts.
- Savanna hero canvas with drifting golden particles, a field-note card and a photographic header.
