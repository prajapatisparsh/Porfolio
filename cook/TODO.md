# Open tasks (user requests + Astra), kept in the repo so nothing is lost
Status: [x] done and verified · [~] coded, awaiting build/verify · [ ] not started

## From the user
- [x] Loader: original tracing dots, smooth (Web Worker / OffscreenCanvas) — no more lag on first load
- [x] Loader: simpler two-level tree (root + two leaves), connectors meet the boxes cleanly
- [x] Hero text: calmer typography like concept U02 (Geist 400, quiet mono metadata)
- [x] Dive captions: no grey box, clean light text
- [x] Phone: everything blurry → DPR floor 1.3 (was dropping to 0.75), sharper floor reflection
- [x] Phone: blurry hash text on 3D blocks → hidden < 700 px (hashes shown as real text in the hero/panel)
- [x] Phone: headline third line clipped → box re-fits after web font loads
- [x] Connector bars glitching at joints (z-fighting) → horizontal bars slightly thinner
- [x] Tab switch must open each exhibit at its default view (like a new page opens at the top)
- [x] Shaft anchor label overflowed its block → shorter text
- [x] Work list "factory" preview: 3D vignette drawn over the role chips → clean card
- [x] Crooked / leaning-left camera (idle sway accumulated) → bounded sway, subject centred
- [x] Exhibit vanished on pinch-zoom; tree sank on tiny scrolls
- [x] Tab-switch lag (hidden exhibits compiled on first click) + camera glide per exhibit
- [x] First-load lag (baked floor, off-thread texture decode, async shader compile, deferred vignettes)
- [x] 18 h measured as ACTIVE time (cook/scripts/active_time.py)
- [ ] Content read-through by the user (case studies, dates, links)
- [ ] Sound (Astra sound.ts): muted by default + toggle — LAST, after 18 active hours

## From Astra (R28 checklist, review 6)
- [~] P0 arches calibrated to projected landmarks (barrel vault; rib feet 8.5/20/32 % W)
- [~] P0 ribs follow the vault; P0 recessed skylight aperture (elliptical, thin lip)
- [~] P1 intermittent rib highlights; P1 vertical concrete weathering
- [~] P1 floor: directional reflection breakup, colder streaks under ribs, perforations +30 %, local floor brightness to target RGB
- [ ] P1 cold wall illumination (+25–35 % local)
- [ ] P2 trapezoid reflection on block faces (separate face/bevel roughness)
- [x] Fins camera re-solved for the row down the hall (far end limited to ~82 % by hall width)
- [ ] Pipes: view-dependent reflections, camera (right edge 94 %, feet 70 %), amber floor pool
- [~] Failure: orange light spill on floor (done), sparks at the contact corner (todo)
- [ ] Send r28 empty hall + four shots back to Astra for scoring
- [x] Remove the word "Neon" everywhere (dive caption, case study, stack list)

## Astra review 7 (r29)
- [x] Broken path continuous (material/geometry mismatch bug)
- [x] Rear light mask, skylight reveal, beam falloff
- [x] Floor pools under cubes and failed leaf
- [x] Right pipe outlet inward, glass body halved, fin edges −60 %, pinpoints
- [ ] Fins reframe to rail 14 %/83 % → 94 %/64 % (hall width limits far end)
- [ ] Angle-dependent pipe glints (2–4 % strips), blocked fin 3 % W
