# 3rd Grade Interactive Lab Spec (Mission: Move!)

Goal: give ONE 3rd-grade lesson a bespoke hands-on interactive lab, matching the quality and style of the exemplar.

## Exemplar — study it first
`3rd-Grade/lessons/unit-1-9-kicking-striking.html`, the `<section id="kicklab">` block appended after
`<script src="../assets/lesson-engine.js"></script>`. Copy its *pattern*, never its content.

## Placement
Append your section right before `</body>`, after the lesson-engine script tag. The section is fully
self-contained: one `<section id="…">` holding its own `<style>` and `<script>`. Do not touch
`window.LESSON` or any engine file. Do not add external files.

## Design rules (non-negotiable)
- **Predict first**: the student makes a choice/guess BEFORE seeing the outcome.
- **Every case teaches**: each possible choice/outcome gets feedback that explains WHY, in 3rd-grade words.
  Wrong answers are real misconceptions, never jokes.
- **Earned done message**: a completion banner appears only after genuinely trying enough cases
  (e.g. tried all 3 options), not after one click.
- **Drawn, not clip-art**: the visual is an inline SVG scene drawn with gradients, depth and care
  (sky/ground gradients, soft shadows, a simple friendly character). High-res = vector. No emoji-only visuals
  (emoji are fine as accents in buttons/labels).
- Animation via requestAnimationFrame; honor `prefers-reduced-motion` (skip animation, jump to end state).
- Feedback region has `aria-live="polite"`; toggle buttons use `aria-pressed`.
- Unique prefix on every id/class (e.g. `#stretchlab`, `.sl-btn`) so nothing collides with the engine.
- **Characters must look presentable, never silly or deformed.** Draw kids with believable proportions:
  head about 1/4–1/5 of total height, neck present, shoulders where shoulders go, arms and legs attached at
  the right joints with natural widths (no noodle or balloon limbs), hands/feet suggested simply. Rounded,
  friendly, simple — like a quality picture-book character, not a scribble. Before finishing, mentally render
  your SVG: if any limb floats, bends backward, or attaches to the wrong place, fix the coordinates. When in
  doubt, show less of the body (waist-up, or a side view) rather than a full figure done badly.
- Kid-bright but on-brand: navy #0E1C42, sky #55C8E8, green #76C043, orange #F78F1E, pink #A53E97;
  fonts already loaded: 'Fredoka' (display), 'Nunito' (body). Section heading style: match exemplar's.
- 60–120 seconds of genuine play; a reset/try-again path; works offline (no network).
- Reading level: short sentences, 3rd grade. Encouraging coach voice.

## Verify before finishing
- `node -e "…"` parse check is not available for inline script; instead re-read your section and trace the
  logic by hand: every button wired, no undefined ids, reduced-motion path works, done condition reachable.
- Do NOT use a browser or server. Code review only.

## Report back (short)
Lesson file, lab name/concept, the done condition, and anything uncertain.
