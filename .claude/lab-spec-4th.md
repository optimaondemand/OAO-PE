# 4th Grade Interactive Lab Spec (Mission: Move!)

Goal: give ONE 4th-grade lesson a bespoke hands-on interactive lab, matching the quality and style of the exemplar.

## Exemplar — study it first
`4th-Grade/lessons/week-17-kicking-and-striking.html` and its lab files
`4th-Grade/lessons/pe-lab.css` + `4th-Grade/lessons/pe-lab.js` (the "Target Trainer").
Copy the *pattern*, never the content.

## Placement — IMPORTANT, this grade forbids inline code
4th grade pages use pe-studio.css/js, whose header comments FORBID inline `<style>` and inline `<script>`.
So, like the exemplar, create TWO new files next to the lesson:
- `<shortname>-lab.css` and `<shortname>-lab.js` (shortname from the lesson, e.g. `nutrition-lab.css`).
- In the lesson HTML: add `<link rel="stylesheet" href="<shortname>-lab.css"/>` in the head after the other
  stylesheets, add `<script src="<shortname>-lab.js"></script>` at the end after the other scripts, and insert
  `<section class="section <prefix>lab" id="lab-…">…</section>` with the lab's markup (markup only, no style/script)
  at a sensible spot in the body, matching the exemplar's section structure (same `.section` wrapper, kicker, h2 style).
- The JS wraps everything in an IIFE that queries by the section's unique class and returns early if absent.
- Scope EVERY css rule under the section's unique class; never bare `svg` or generic tags (that bug bit the exemplar once).

## Design rules (non-negotiable)
- **Predict first**: student commits to a choice/guess before seeing the outcome.
- **Every case teaches**: all outcomes get feedback explaining WHY, 4th-grade voice (a bit more "coach/science" than 3rd).
- **Earned done message** after genuinely trying enough cases.
- **Drawn, not clip-art**: one polished inline SVG scene (gradients, depth, shadows, a character or apparatus);
  high-res = vector. Preserve ids the JS animates.
- requestAnimationFrame animation with `prefers-reduced-motion` fallback; `aria-live="polite"` feedback;
  `aria-pressed` on toggles.
- **Characters must look presentable, never silly or deformed**: believable kid proportions (head ~1/4–1/5 of
  height, neck, shoulders, limbs attached at correct joints with natural widths), picture-book quality.
  Mentally render the SVG before finishing; fix any floating or misattached limb. Prefer waist-up or side view
  over a badly drawn full figure.
- Brand palette: navy #0E1C42, sky #55C8E8, green #76C043, orange #F78F1E, pink #A53E97, teal #0E5568.
  Match the page's existing fonts and section header pattern.
- 60–120 seconds of real play; reset path; offline; unique prefix on all ids/classes.

## Verify before finishing
Run `node --check <shortname>-lab.js` to parse-check the JS. Re-read your HTML section: every id the JS uses exists.
Do NOT use a browser or server.

## Report back (short)
Lesson file, new files, lab concept, done condition, anything uncertain.
