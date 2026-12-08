# 5th Grade Interactive Lab Spec (Mission: Move!)

Goal: give ONE 5th-grade lesson a bespoke hands-on interactive lab, matching the quality and style of the exemplar.

## Exemplar — study it first
`5th-Grade/lessons/unit-1-9-kicking-and-striking.html`, the `<div class="act" id="plantlab">` block
(the "Plant-Foot Physics Lab") inside OBJ 1. Copy the *pattern*, never the content.

## Placement
5th grade pages use `../assets/lesson.css` + `lesson.js` (mission system: briefing overlay, tracker,
`.obj.reveal` sections, `.act` activity cards). Insert your lab as a `<div class="act" id="…">` INSIDE the most
relevant `.obj` section (after the teaching content it reinforces), with its own scoped `<style>` and `<script>`
right inside/after the div, like the exemplar. Do not touch lesson.css/lesson.js or the tracker logic.
Do NOT reuse these class names for your own elements (they belong to lesson.css): act, callout, cards, chip,
chips, flip, journal, obj, play, reveal, sys, sys-grid, vc, wrap, foot. Prefix everything (e.g. `.nl-btn`).

## Design rules (non-negotiable)
- **Predict first**, **every case teaches**, **earned done message** — same philosophy as the exemplar:
  student predicts, runs all trials/cases, evidence proves the answer, done message compares their prediction
  to what the evidence showed.
- **Drawn, not clip-art**: one polished inline SVG scene with real care (gradients, light, depth — the exemplar
  is a night stadium with floodlights). 5th grade = most cinematic of the elementary grades.
- requestAnimationFrame animation, `prefers-reduced-motion` fallback, `aria-live="polite"` feedback,
  `aria-pressed` toggles.
- Light card context: `.act` sits on a light card — style controls for light backgrounds
  (#dbe2ee borders, white bg, #37415a text), like the exemplar's buttons.
- **Characters must look presentable, never silly or deformed**: believable athlete proportions (head ~1/5–1/6
  of height, neck, shoulders, limbs attached at correct joints with natural widths), sports-poster quality.
  Mentally render the SVG before finishing; fix any floating or misattached limb. Prefer a silhouette or
  side view over a badly drawn full figure.
- Brand palette: navy #0E1C42, sky #55C8E8, green #76C043, orange #F78F1E, pink #A53E97, teal #0E5568, gold #C7922C.
  Fonts already loaded: Oswald (display) + Archivo.
- Voice: "sport scientist" — slightly more technical than 4th grade; evidence words (test, trial, proof).
- 60–120 seconds of genuine play; reset path; offline; unique prefix on all ids/classes.

## Verify before finishing
Re-read your block and trace logic by hand: every button wired, ids exist, reduced-motion path works,
done condition reachable. Do NOT use a browser or server.

## Report back (short)
Lesson file, lab concept, which .obj section you placed it in, done condition, anything uncertain.
