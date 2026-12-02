# Cook ledger: Sparsh Prajapati portfolio

CLOCK CORRECTION (2026-12-02 01:12 UTC, measured with `date -u`): round time stamps from round 4 onward were estimates and ran ahead of the real clock. Real elapsed at this note: 7.5h of the 18h floor (floor ends 2026-12-02 11:40 UTC). Usage: the 5h window was exhausted once (subagent hit the limit at ~01:10 UTC); from here: one scene critic per round, fewer parallel agents.

Started: 2026-12-01 17:40 UTC (23:10 IST)
Time: floor 18h (until 2026-12-02 11:40 UTC) | cap none
Bar: composition 99 | light 99 | color 99 | materials 99 | detail 99 (stills, similarity) | motion 9/10. UI mapped: composition=layout/spacing, materials=typography/components, motion=interaction/transitions.
Calibration offset: none yet
Usage: not readable in this harness; pace by time.
Gate: stills approved [no] | final deploy [not started; needs user OK]
Best so far: none yet

## Decisions
- 17:40 Plan v2 approved ("go"). Astra images R01-R05 are the targets; R06-R07 (shaft, vignette sheet) were not delivered, so those shots rest on the rubric.
- 17:50 R06 vignette sheet arrived in chat only (no file on disk); described in SHOTS.md S06 and used as a written target.
- 17:45 Renderer: three.js WebGLRenderer (WebGL2) via R3F, not WebGPURenderer, because Astra flagged custom material/postprocessing incompatibility, only ~3/32 big sites ship WebGPU, and this container can only verify WebGL2. Revisit if time allows.

## User feedback inbox
- 2026-12-01 "can u add such similar animation in the footer or middle that are beside texts ... not so big as this one but small" | open
- 2026-12-01 "dont build anything without taking approval from me or explaining to me what u are building" | plan v2 approved, closed for the plan; keep explaining each round
- 2026-12-01 "sodium amber is perfect, no photo" | applied in brief
- 2026-12-01 19:15 "the text at bottom left in the desktop image is looking goofy as hell ... so i think u can be better man" | open: hero headline replaced by editable record sentence
- 2026-12-01 "some actions can have sounds i think but leave for last that is after all tasks after all 18 hours" | open, scheduled after the 18h floor

---

## Round 01

Time: 17:40 to 18:12 UTC | total elapsed 0.5h
Usage: not readable
Focus: S01 hall, build from scratch, because nothing existed.

Changes:
- Next.js 16 + R3F 9 + three 0.187 scaffold, still harness (`cook/scripts/stills.mjs`, swiftshader WebGL2, ~2 min per still), color check.
- Hall: lathe wall + dome, 12 swept steel ribs, ring beams, oculus. Concrete046 (ambientCG CC0).
- Floor: code-made perforated plates + ambientCG wet roughness; custom planar reflector shader (additive reflection, vertical streak blur, fresnel). drei MeshReflectorMaterial was dropped because it multiplies the reflection into a dark albedo.
- Merkle tree: 7 rounded blocks + connector bars with an edge-mask shader (amber edges); lens shift for straight verticals; beam cone shader; haze cards.

Stills: `cook/stills/r01/` | Side by side: `cook/compare/r01/S01.jpg` (intermediate attempts S01b to S01h kept in compare/r01)

Scores, eyeballed: critic median (2 critics, opus + sonnet), no calibration yet

| Shot | Comp | Light | Color | Materials | Detail | Motion | vs last round |
|---|---|---|---|---|---|---|---|
| S01 | 64 | 52 | 60 | 39 | 34 | n/a | first |

Raw critic scores: A 60/48/58/38/32, B 68/55/62/40/35
Own score (logged, never decides): 70/60/72/55/50

Measured (command and result):
- color check S01 vs R01: saturation mean delta +0.060 (worst +0.171), brightness mean delta -0.030 (worst -0.092)
- render: 125 s per still at 1672x941 in swiftshader (software GL, not representative of GPU frame time)

Not checked this round:
- realtime frame time on a GPU (no GPU in this container)
- S02 to S06 (not built yet)

Top gaps from critics:
1. S01 walls: smooth grey, need board-formed panels, tie holes, staining, darker toward the sides.
2. S01 floor: too matte and too blurry; needs sharp mirror edges, wet sheen, specular streaks, puddle variation.
3. S01 oculus and beam: blown-out disc and a hard tube; needs a soft cone, a cool recessed oculus, haze filling the dome. Blocks need brushed faces, thicker gold bevels, thicker connectors.

Progress note sent: 18:13
Stop check: bar no | floor no | stills approved no | final checked no -> next round
Next focus: S01 materials and detail (walls, floor, blocks), then light (oculus, beam, haze).

## Round 02

Time: 18:13 to 18:27 UTC | total elapsed 0.8h
Usage: not readable
Focus: S01 materials and detail, because round 1 critics rated materials 39 and detail 34.

Changes:
- Walls: generated board-formed concrete texture (ambientCG scan + panel seams + tie holes + staining), normal map.
- Ribs: wider, glossy, cold rim highlight. Oculus: cooler, recessed collar and concrete lip. Dome darker.
- Floor: sharper reflection (lower lod, shorter streak), darker albedo, wetter roughness.
- Blocks: generated brushed-metal roughness/normal, thicker chamfered gold edges, thicker connectors, front fill light.
- Beam softer and fades at the top; more haze cards; stronger vignette; contrast +0.14.

Stills: `cook/stills/r02/` | Side by side: `cook/compare/r02/S01.jpg`

Scores, eyeballed: critic median (2 critics, opus + sonnet)

| Shot | Comp | Light | Color | Materials | Detail | Motion | vs last round |
|---|---|---|---|---|---|---|---|
| S01 | 65 | 59 | 68 | 47 | 49 | n/a | +1 +7 +8 +8 +15 |

Raw: A 68/58/66/48/50, B 62/60/70/45/48. Own: 74/66/74/60/60.

Measured: color check S01: saturation +0.102 (worst +0.401), brightness -0.053 (worst -0.112). Contrast pass raised saturation; trim next round.

Not checked: GPU frame time; other shots.

Top gaps from critics:
1. Floor: reflection reads as a second chart; fade it with distance from the object, break it up with puddles, show perforation more.
2. Ceiling: remove radial dome spokes and the deep collar, flush smaller oculus; ribs as thin glass arches; lift wall albedo.
3. Blocks: trim should be metallic gold that reflects, not neon emission; cleaner dark faces; wider haze and ambient bounce.

Progress note sent: 18:28
Stop check: bar no | floor no | stills approved no | final checked no -> next round
Next focus: S01 floor reflection falloff + ceiling + trim; then start S07 (shaft) and the site structure.

User inbox update:
- 18:22 R07a/R07b shaft + U01 UI frame received in chat (no files). Logged as S07/U01 targets.

## Round 03

Time: 18:28 to 18:45 UTC | total elapsed 1.1h
Focus: S01 floor falloff, ceiling, trim (round 2 gaps).
Changes: reflection fades with distance in front of the tree + puddle mask; ribs stopped at mid-dome; collar removed; oculus smaller; trim less emissive; tree scaled to 0.8.
Stills: `cook/stills/r03/` | Side by side: `cook/compare/r03/S01.jpg`

| Shot | Comp | Light | Color | Materials | Detail | Motion | vs last round |
|---|---|---|---|---|---|---|---|
| S01 | 58 | 55 | 65 | 48 | 40 | n/a | -7 -4 -3 +1 -9 (regression) |

Raw: A 55/50/58/45/35, B 62/60/72/50/45. Measured: saturation +0.114, brightness -0.060.
Regression cause (my read + critics): ribs stopping mid-dome left a flat black ceiling disc; tree shrank 6%; floor still reads as a clean mirror because perforations do not interrupt the reflection.
Decision: revert rib stop and tree scale to round 2 values; keep the reflection falloff.
Parallel: sections builder subagent started 18:47 on src/components/sections/**, src/content/**, src/styles/sections.css (U01-U03 + path, stack, contact).
Next focus: floor perforations that mask the reflection, broken reflections in dry areas, arches overhead, haze bluer.

## Round 04

Time: 18:45 to 19:55 UTC | total elapsed 2.25h
Focus: breadth after S01 depth: all exhibits (S02 pipes, S03 tampered, S04 glass wall), shaft S07, hero overlay, interaction; parallel builders for sections and vignettes.
Changes:
- Floor perforations mask the reflection; dry areas blur more (round 3 gap).
- Exhibits: Pipes (glass, amber chunks queued at the cut), GlassWall (louvered fins, one blocked plate), Merkle tamper animation (leaf heats and tips, path lights bottom-up, recomputed root forks away). One exhibit on the plinth at a time; switching sinks/raises.
- Shaft: concrete shaft under the plinth, 5 rings (deepest amber), bolted collar, platform block; dive camera path driven by store.dive.
- Hero overlay: editable record sentence with real SHA-256 Merkle root (WebCrypto); failed/verified status; exhibit switcher; drag-to-orbit with inertia (horizontal only, touch-action pan-y).
- Sections builder delivered 6 sections + demos (consent widget 10 scripts, PII scan with Verhoeff-valid fake Aadhaar, ledger, CRM sync cut/resume, lead scores + LLM fallback, 12-role ladder, work index with RBAC/tender/AI-factory details, path, stack, contact). Vignette builder delivered 8 vignettes on one shared canvas (drei View), off-screen pause, reduced-motion still.
Stills: `cook/stills/r04/` | Side by side: `cook/compare/r04/all.jpg`, `cook/compare/r04/S02S04.jpg`

External critic (Astra, different model, via user, on the first r04 sheet before S02/S04 fixes), eyeballed:
| Shot | Comp | Light | Color | Materials | Detail |
|---|---|---|---|---|---|
| S01 | 89 | 53 | 72 | 47 | 52 |
| S02 (pre-fix) | 55 | 43 | 57 | 31 | 39 |
| S03 | 73 | 46 | 55 | 34 | 42 |
| S04 (pre-fix) | 24 | 33 | 46 | 29 | 37 |
Astra gaps adopted: S01 reflections should break into streaks with a silver center aisle, wider oculus glow feeding several soft shafts, bevels metallic not uniform neon; S02 8 separate cubes at the inner end, assembly ~88% of width, hollow bore legible; S03 continuous bright path core, fork and fallen leaf closer; S04 camera at the near end looking along the array, fins transmissive with thin polished edges, no red bloom.
Not checked: GPU frame time; full-page site render with the 3D hero (swiftshader too slow for scroll capture, pending).
Decisions:
- 19:30 Floor opens as an iris via shader discard instead of sliding lids (lids read as dark discs on the floor).
- 19:35 Hero headline replaced by editable record sentence (user feedback 19:15).
Astra deliveries 19:40: loader target (dotted wireframe tree, R08a), hero redo + failed state (U04b), exhibit-change transition frame (R08b, used only for the glowing floor seam idea).

## Round 05

Time: 19:55 to 20:55 UTC | elapsed 3.25h
Focus: Astra critic gaps on S02/S04 framing + iris floor + dive wiring.
Changes: iris floor opening via shader discard; S04 camera along the fin row; S02 bigger pipes; continuous tamper path; scroll-driven dive (420svh pinned hall) with per-ring layer captions; beam/haze fade during dive; aspect-aware live FOV; phone-free resume.pdf (PyMuPDF redaction, verified no digits or tel: link remain).
Site capture: `cook/stills/r05site/sheet.jpg` (hero, iris, mid-dive, anchor, sections).

| Shot | Comp | Light | Color | Materials | Detail |
|---|---|---|---|---|---|
| S01 | 75 | 63 | 71 | 56 | 50 |
| S02 | 52 | 58 | 61 | 44 | 43 |
| S03 | 61 | 57 | 61 | 47 | 49 |
| S04 | 67 | 59 | 69 | 53 | 51 |
Raw A: S01 72/64/70/56/54 S02 48/55/52/38/44 S03 60/56/54/42/50 S04 68/58/66/48/52. Raw B: S01 78/62/72/55/45 S02 55/60/70/50/42 S03 62/58/68/52/48 S04 65/60/72/58/50.
Weakest (both critics): floor reads mirror-sharp with perforations printed over the reflection.

## Round 06

Time: 20:55 to 21:45 UTC | elapsed 4.1h
Focus: floor material (both critics, all shots).
Changes: found that reflection mip levels never generated (multisampled render target) so roughness blur was a no-op; set multisample 0, blur now real; puddle mask; perforation mask softened (0.55 floor instead of 0.04); ribs end at a ring at r=3.1; lit oculus throat; molten heat texture; neutral black lift and vignette eased (S01 corners were HSV-saturated blue-black).
Measured color (final r06): S01 sat +0.010 bri -0.015; S02 sat -0.081 bri +0.011; S03 sat -0.053 bri +0.023; S04 sat -0.095 bri +0.047.

| Shot | Comp | Light | Color | Materials | Detail |
|---|---|---|---|---|---|
| S01 | 76 | 62 | 70 | 57 | 52 |
| S02 | 64 | 56 | 65 | 50 | 47 |
| S03 | 70 | 56 | 58 | 48 | 47 |
| S04 | 68 | 56 | 63 | 49 | 53 |
Raw A: S01 72/55/62/58/52 S02 60/50/58/48/45 S03 68/52/50/45/48 S04 62/50/55/45/50. Raw B: S01 80/68/78/55/52 S02 68/62/72/52/48 S03 72/60/66/50/45 S04 74/62/70/52/55.
Weakest: materials (floor wet/mirror vs dry grey; glass reads frosted) and ceiling reads as a flat spoked disc.

## Round 07

Time: 21:45 to 22:10 UTC | elapsed 4.5h
Changes: vaulted dome (wall 3.3m, superellipse rise to 5.8m) so ribs read as arches; floor albedo darker, puddles larger, sharper in puddles; thicker blocks (depth 0.78, bevel 0.06); deeper orange molten heat; tamper path glow reduced (white flare at junction); glass edges less neon, thinner hot frame; credits page; OG image + favicon + metadata.
Critics: running.
Round 07 critic medians (regression): S01 72/59/65/50/45 · S02 55/55/62/43/43 · S03 58/46/54/39/41 · S04 54/54/61/43/46. Cause: deeper boxes, darker floor, heat cut too far, oculus ring. Reverted in round 8.

## Round 08

Time: 22:10 to 22:50 UTC | elapsed 5.2h
Changes: reverted box depth/floor tone to r6; ribs slimmer; oculus ring removed; redder molten heat with near-black base; root stem no longer heats (flare).
| Shot | Comp | Light | Color | Materials | Detail |
|---|---|---|---|---|---|
| S01 | 76 | 62 | 69 | 54 | 49 |
| S02 | 64 | 56 | 64 | 47 | 46 |
| S03 | 67 | 59 | 66 | 48 | 47 |
| S04 | 68 | 59 | 65 | 46 | 47 |

## Round 09

Time: 22:50 to 23:45 UTC | elapsed 6.1h
Changes: live lens shift survives aspect FOV logic (was reset), landscape keeps vertical FOV, portrait shrinks exhibit and shifts lens; ribs end at a thin mid-dome ring (no spokes, no flares under the oculus); transmission glass tried and rejected (swiftshader screenshot timeout = too slow for weak GPUs); clearer non-transmissive glass; haze -40%.
Measured color: S01 sat +0.032 bri -0.031; S02 sat -0.051 bri -0.021; S03 sat -0.027 bri +0.003; S04 sat -0.050 bri -0.013.
| Shot | Comp | Light | Color | Materials | Detail |
|---|---|---|---|---|---|
| S01 | 77 | 65 | 68 | 53 | 45 |
| S02 | 69 | 63 | 65 | 46 | 43 |
| S03 | 63 | 59 | 67 | 49 | 45 |
| S04 | 67 | 62 | 69 | 46 | 44 |
Raw A: 72/60/62/50/45, 60/58/60/42/45, 55/55/62/45/45, 62/58/63/40/42. Raw B: 82/70/74/55/45, 78/68/70/50/42, 70/62/72/52/45, 72/66/74/52/46.
Plateau note: 3D scores sit around 60 for 4 rounds; consistent remaining gap = surface materials (concrete grain, floor wet streak highlights, glass slab thickness). Decision: one UI round next (sections and hero vs U01-U04b), then a dedicated materials pass with new textures.
Best so far: round 9 (`cook/stills/r09/`), commit on branch.

## Round 10

Time: 23:45 to 00:40 UTC | elapsed 7.0h
Focus: materials (all critics, 4 rounds).
Changes: rebuilt wall texture (contrast x2.3, drips, blotches, tie holes with rings), wall repeat 16x1.15; floor normal strength 3.4, reflection distortion 0.02; reflection strength 2.5; glass fins with body (opacity 0.16). Also: loader (dotted tree), Lenis smooth scroll + ScrollTrigger sync, sections reviewed at 1440 and 390.
| Shot | Comp | Light | Color | Materials | Detail |
|---|---|---|---|---|---|
| S01 | 76 | 65 | 74 | 59 | 55 |
| S02 | 62 | 63 | 71 | 53 | 50 |
| S03 | 63 | 60 | 66 | 54 | 51 |
| S04 | 71 | 61 | 70 | 52 | 53 |
Raw A: 72/62/70/60/55, 62/60/68/50/50, 65/58/62/52/50, 70/58/66/45/50. Raw B: 80/68/78/58/55, 62/66/74/55/50, 60/62/70/55/52, 72/64/74/58/55.
Best so far: round 10.

## Round 11

Time: 00:40 to 01:25 UTC | elapsed 7.75h
Changes: exhibit 2 Reconnect/Cut (pipes flow), exhibit 3 Try the export (plate flash + audit count), floor seam glow during exhibit switch; procedural molten crackle (texture reuse looked tiled); S03 camera closer; lit bar glow halved (junction flare); per-batch static server (`cook/scripts/render.sh`) after the dev server hit the 2h background cap.
Interaction test (Playwright, live): switch, reconnect, export, tamper all work, no page errors. `scratchpad/ui2/x.jpg`.
Critics: running (scene A/B + one UI jury critic).
Round 11 critic medians: S01 76/64/66/59/54 · S02 60/62/64/49/50 · S03 66/60/66/53/51 · S04 64/62/65/49/53. Color dropped: critics read the grade as neutral grey vs the reference's cool steel blue (saturation matched, hue did not).
UI jury (fresh, Awwwards rubric, 8.5 = SOTD): design 7.0, usability 6.0, creativity 8.0, content 7.0. Top items: hero text too small/low contrast over the scene, copy collides with reflections, dive captions illegible and the anchor ending weak, 3D-to-sections handoff looks like a generic dark template, inverted heading hierarchy, three different ambers, stock headlines, weak failed-proof feedback, loader sits low.

## Round 12

Time: 01:25 to 02:30 UTC | elapsed 8.8h
Changes: cool steel-blue grade (beam, haze, fog, hemisphere, spot, pool, wall bounce); S02 camera closer; S04 camera down the row; molten glow smoother with fine scratch noise; hydration mismatch fixed (SyncDemo stamped initial log rows with Date); site content now server-rendered (static HTML has the sections) + skip link; hero: bottom scrim, record text clamp(28,3.1vw,46), panel 14px, 38px buttons, hash diff "expected vs computed" on failure, Undo is primary; dive captions on panels with amber rule; loader centered and label 13px #9ca3af; 3D amber unified toward #ffb224; README. Sections builder resumed with the UI jury's section items.
| Shot | Comp | Light | Color | Materials | Detail |
|---|---|---|---|---|---|
| S01 | 76 | 70 | 77 | 60 | 57 |
| S02 | 57 | 64 | 72 | 48 | 51 |
| S03 | 64 | 60 | 64 | 53 | 55 |
| S04 | 54 | 59 | 73 | 50 | 47 |
Raw A: 72/68/74/60/58, 58/60/66/40/52, 68/58/55/48/54, 52/56/68/42/48. Raw B: 80/72/80/60/55, 55/68/78/55/50, 60/62/72/58/55, 55/62/78/58/45.
Measured color r12: S01 sat +0.092 bri -0.016; S02 sat +0.016 bri +0.012; S03 sat +0.031 bri +0.021; S04 sat +0.013 bri -0.006.
Staged for r13: S02 camera between r11/r12 (oculus back in frame), S04 longer lens + 70 thinner fins on a visible plinth.

## Round 13

Time: 02:30 to 03:35 UTC | elapsed 9.9h
Changes: sections jury fixes by builder (hierarchy, hall panels, perforated dividers, ring labels, one amber, copy, previews on every row, count-up safety, hydration-safe formatting); adaptive DPR (PerformanceMonitor) + lighter mobile reflector; batch script (build once, serve out/, all captures).
| Shot | Comp | Light | Color | Materials | Detail |
|---|---|---|---|---|---|
| S01 | 76 | 67 | 75 | 59 | 54 |
| S02 | 55 | 63 | 72 | 50 | 50 |
| S03 | 64 | 58 | 63 | 49 | 48 |
| S04 | 54 | 56 | 69 | 45 | 48 |
Raw A: 72/62/70/55/50, 55/58/65/45/45, 62/55/55/45/45, 45/50/62/35/40. Raw B: 80/72/80/62/58, 55/68/78/55/55, 65/60/70/52/50, 62/62/75/55/55.
UI jury r13: design 7.6, usability 6.8, creativity 8.3, content 7.4 (was 7.0/6.0/8.0/7.0). Top: link the editable sentence to the tree visibly (hash on block faces, editable affordance), action buttons as primary CTAs + named exhibit tabs, exhibit state labels in-scene, section layout/size items (sent to builder).
Applied after scoring (renders in r14): sparks on failure, grounded leaf, Y-cradles, dark-steel connectors (only the failure path glows), S04 aimed down the row with 92 fins to the wall, softer glass glints.

## Round 14

Time (real): 01:15 to 02:05 UTC | elapsed 8.4h
Changes: hashes printed on every block (leaf 0 = the editable sentence's hash; root = signed root; forked root = recomputed hash), in-scene exhibit notes, named tabs Ledger/Sync/Wall, primary CTAs, Edit chip, character diff on failure, record in display face 30-52px; sparks on failure; grounded leaf; Y-cradles; dark-steel connectors; S04 longer row (92 fins), taller fins, wide-lens compromise camera (the 9.5m hall cannot reproduce the reference corridor framing at a normal lens). Sections builder round 2 (CRM fold, body 16-17px, stats list on mobile, full-row toggles, contact line "Let's build something you can verify.").
Usage pacing: one scene critic (A, the stricter one) + one UI jury this round.
Scene critic A (single, stricter; compare with A-raw history, not medians): S01 72/62/70/58/55 · S02 55/58/62/50/50 · S03 60/55/55/45/48 · S04 40/50/65/45/40. A-raw r13: S01 72/62/70/55/50 · S04 45/50/62/35/40.
UI jury r14 (sonnet): design 8.5, usability 7, creativity 9, content 8 (~8.2). Top: link sentence to leaf 0 visibly, move tree away from text, tab captions, bigger scroll cue, meta text ≥12-13px, case-study compositions too similar.

## Round 15

Time (real): 01:45 to 02:30 UTC | elapsed 8.8h (container restart cost one batch re-run)
Changes: leaf-0 leader line; subject offset right on wide screens; tab captions; scroll cue; floor wet sheen toward the shaft; meta text ≥11-12.5px; builder: distinct case-study compositions (consent demo as centrepiece bleeding right, CRM inverted).
Scene critic A: S01 80/70/78/66/62 (best yet; A r14 72/62/70/58/55) · S02 60/64/74/52/56 · S03 66/60/68/48/54 · S04 38/50/70/40/44.
UI jury (sonnet): 8.0/6.5/9.0/7.5 (r14 8.5/7/9/8; within noise). Items taken: leaf 0 clear of the text, panel title "Try it · three proofs", active tab fill, pulsing Edit chip, brighter leader, mobile nav hidden + stronger scrim, footer ledger callback (shows the visitor's root, or the mismatch if they left it broken).
After scoring: dive ends on the anchored root block with the signed hash; S04 rebuilt: fin row across the hall diameter, camera near the wall looking down it (first fin near the left edge, vanishing point right of centre).
Best so far: round 15 for S01-S03; S04 from round 16.

## Round 16

Time (real): 02:30 to 03:10 UTC | elapsed 9.5h
Changes: hero (tree lifted/right, panel title, tab fill, pulsing Edit, brighter leader, mobile nav hidden, stronger mobile scrim), footer ledger callback, anchored root at the shaft bottom, S04 rebuilt across the hall diameter.
Scene critic A: S01 80/72/82/68/65 · S02 70/70/78/60/62 · S03 68/70/72/55/55 · S04 55/62/75/55/55. Best round on every shot (git tag r16-best).
Root problem named: room reads as a wide low drum under a dome vs the reference's tall narrow vault.

## Round 17 (in progress)

Changes: hall radius 9.5→8.4, wall 3.3→4.2, top 5.8→6.5; S01 camera z 7.9 fov 60; S04 camera and fin row scaled into the smaller hall; floor sheen clipped at the beam (hard slit at the back); fallen leaf rests on the floor (was clipping into a wedge). Eyeballed S01 against r16: walls read taller and closer, more like the reference vault. Rollback point: commit 4441b888e299dbae914e43aa3fe9b65fb6c4a88a (local tag r16-best; tag push refused by remote).
Round 17 scene critic A: S01 80/72/82/68/64 · S02 62/70/78/52/58 · S03 72/62/58/48/54 · S04 48/60/72/42/52. Regression on S02-S04 vs r16 (S01 equal).
Decision: revert hall geometry and S01/S04 cameras to r16 values; keep r17 fixes (grounded fallen leaf, sheen clipped at the beam). Live hero lens shift -0.02.
User check-in 03:25 UTC asked if anything is needed from Astra: gave a sound.ts code prompt; asked for still approval and permission to deploy a Vercel preview.

## Round 18 (2026-12-02 ~02:45 UTC)
- Change: pipe glass makeGlass(1.5, 0.13) kept; glass wall fins tuned (env/roughness), plainer connectors.
- Result vs r16 (cook/compare/r18/S02_r16v18.jpg, S04_r16v18.jpg): marginal gain; fins read slightly thicker, no regressions. KEEP.
- No critic run this round (change too small to move scores). Waiting on Astra's per-image guidance on r16 comparisons before the next big pass.
- Vercel: connector only sees team "Milan" (milan18, no projects); asked user to confirm before deploying.

## Round 19 (2026-12-02 ~03:45 UTC) — shared world per Astra review 2
- Transverse arches (barrel-vault read), no ceiling rings, oculus 1.4, faceted walls, ambient −50%, spot +40%, fog −30%, streaky wider beam,
  finer perforations, softer reflections, S04 solved broadside camera (fins 13%→93%, hot fin 72%).
- vs r16 (cook/compare/r19): KEEP. Architecture reads as a vault/tunnel; S04 composition fixed; fallen leaf readable.
- Defects found: floor normal distortion too strong (rippling water look) and arches shade like round pipes → both fixed in r20 code.
- Vercel: user's own team now connected; deploy blocked: "add a Login Connection to your GitHub account first" (user action).

## Round 20 (2026-12-02 ~04:05 UTC) — materials per Astra review 2
- Pipe glass: highlight strips + inner wall, no direct specular; pipes R 0.46, Y 1.3, saddle clamps, bolts; amber chunks with hot bevels.
- Blocks: darker machined metal, outline glow 0.48→0.2, bevel radius 0.06; only the failing path glows; failed leaf dark core + hot edges + speckle.
- Fins: opacity 0.025, vertical strip + low cold reflections, thin machined base, hot fin #FF5426 thicker frame + crossbar + red light.
- Floor distortion calmed; arches flat-shaded 0.24 x 0.30.
- vs r19 (cook/compare/r20): KEEP. Biggest wins S02 (reads as real glass tubes) and S03 (failure reads as heat, not orange paint).
  Watch: S01 now quite dark; gold trim may be too subdued vs ref.
## Round 21 — Astra assets
- Env map → Astra's 360 hall with reflection cards (public/env/hall_astra.jpg). Floor wet/dry from Astra puddle mask (public/tex/puddle.jpg).
- Vercel: project sparsh-portfolio created in user's team, linked to repo; first deployment dpl_GmQGpWxhtM94qxaCPRnwNd1pxueK (marked production by Vercel as first deploy of new project; vercel.app URL only).

## Round 21 — Astra env + puddle mask: KEEP (floor now patchy wet/dry; env subtle). Sent target-vs-r21 to Astra (cook/compare/r21astra).
## Round 22 — S03 back toward target (saturated orange failure, orange path, leaf light off the block), trim glow 0.32: KEEP.
  Self-critique vs target: failed blocks too yellow/flat; S01 darker than target, weak beam pool on floor.
## Round 23 — ember hue deeper (#ff4507-ish core, crackle), exposure 1.05→1.12, floor beam pool radius 3.0 and +45%. Rendering S01, S03.
## Round 23 — rendered (S01,S03) but superseded by Astra review 3 before evaluation.
## Round 24 — Astra review 3 checklist (see cook/ASTRA_REVIEW_3.md)
- Arches #0a1016 metal .95 rough .28 env .35, only transverse set (cross braces removed), 0.15 x 0.22, faint rim. Walls env .18, dome .2.
- Failure: molten amber palette at modest intensity (no white bloom); proof path solid #FFA51A core; connectors 0.125 bronze-black, zero glow intact.
- Failed leaf moved toward centre, tilt 0.2 rad, floating fork +0.45 right, leaf light 7.5 moved off the block; tree +0.14 up.
- Floor: puddle contrast compressed (0.4–0.82), features 12m, holes −25%, seams −50% contrast. Beam: soft, no bands. Oculus lip −30%.
- Pipes: rims −63% emissive, thinner; glass opacity .065, env 1.6; broken wandering strips; cubes 0.33, palette B85B03/ED910A/FFB224.
- Fins: env .7, short top highlights varying per fin, no frosted base, edges −50%; hot fin #FF5722 2.6, thinner frame, bar at 31%.
- Cameras: S02 fov 48 from z 8.8, gap ~53% W, shift .19 for skylight; S04 solved (near fin 79% H, hot 68% W, skylight ~81% W).
- r24 result (cook/compare/r24): KEEP — best round. All four closer to target: dark arches, molten failure, S04 perspective, skylight back in S02.
  Left: path slightly yellow; pipes installation small (~77% W). Sent target-vs-r24 for Astra (cook/compare/r24astra).
## Round 25 — path colour → orange (#FF7A0A-ish, 1.15), S02 fov 48→44.
- r25 result: S03 path now true orange (KEEP). S02 fov 44 fills width but clips skylight → compromise fov 46 / shift .19 for next render.

## Bug fix (user report, phone): exhibit vanished on pinch-zoom
- Cause: iOS pinch-zoom shrinks innerHeight and pans the layout viewport → read as scroll → dive > 0.03 sank the tree.
- Fix: dive held while visualViewport.scale > 1, measured on layout viewport; exhibit sinks only at dive > 0.075 (floor opens 0.08).
- Verified with cook/scripts/pinch-test.mjs (zoom 2.5x + pan 120px: overlay opacity stays 1). Deployed to production URL.

## Round 26 — Astra review 4 (R24 = 64.1/100; cook/ASTRA_REVIEW_4 summary below)
Astra: R21 over-processed, R24 too sterile; "darkness contains detail"; stop redesigning the tree; fix the hall.
- Hall: one continuous shell (wall flows into vault, panels run up, fades dark with height); fuller vault (crowns up); arch #101820
  rough .22 with narrow cold rim highlights; 2 faint longitudinal ribs; skylight lip −30%, colour #D3E8F8.
- Failure: R26 palette (#8C2F03/#C65104/#F88608/#FFB83A), finer turbulence + speckle, side faces mostly metal, face −30%.
- Proof path: thin emissive core (≈half the bar) #FF8A08-ish; inactive connector env −40%. Node trim −30% with cold top bevels.
- Fallen leaf pushed back (raises on screen), contact shadow; floating fork −10%.
- Pipes: Y 1.45, camera lower (1.0) shift .21; cubes 30% taller, gaps −30%, face +20%, edges −20%; layered glass bands (5),
  peaks +60%, grey wash −40%; stronger orange floor light.
- Fins: row now through hall centre, 86 fins, blocked #32; solved camera (near 9%, far 94%, hot 67%, skylight 74%/visible);
  boundary-attached highlights + faint outlines + bottom edge, env .45; hot fin #FF5426, thicker bar, light off the base.
- Floor: blur −30%, perforation normals +25%, seams back, local ambient +50%, irregular narrow skylight sheen.
- Beam narrower (−20%), more density variation; haze −30%; fog −25%.
- r26 result: KEEP. S01 vault continuous (no wall/ceiling line); S02 pipes higher, layered glass; S04 row reaches 96% W with skylight;
  S03 failure closer to target. Regression found & fixed: proof-path core was zero on every visible face (axis bug) → r26b S03 OK.
## Loading performance (user report: laggy loading screen on first load, most devices)
- Causes: loader redrew ~2k dots/frame on the main thread; floor maps built in JS (1024² loops); images decoded at GPU upload;
  all shaders compiled in one blocking first frame; vignette canvas compiled at the same time; loader waited 45 full frames.
- Fixes: CSS/SVG loader (compositor-only); floor maps baked (cook/scripts/bake_floor.py); ImageBitmapLoader (off-thread decode);
  two unused textures dropped; compileAsync before first frame; vignettes start after the hall; ready after 15 frames.
- Measured (CPU-only renderer, phone viewport): ready 28.4 s → 15.0 s, main-thread long tasks 68 → 20 (cook/scripts/load-test.mjs).

## Round 27 (Astra review 5: plateau at 64.2 → rebuild the empty hall first)
- Empty-hall shot S00. Free-standing nave arches (tall, rounded, from the floor) at z 3.2/-2.6/-5.2/-7.3 replace dome-following ribs.
- Procedural HDR light rig (src/scene/hallEnv.ts: zenith sky 15, side strips 4, secondary cards 1.2–1.5, dark 0.02) replaces the panorama.
- Vault darker (0.2 at top), floor blur −35%, stronger skylight sheen.
- r27b: hairline cold highlights along each arch (vertex-colour variation), bluer dimmer sky with visible lip, beam +35%.
  Self-assessment: biggest step toward R01 so far (nested glassy arches, floor streaks). Sent empty hall + S01 to Astra.
- r27c: front arch widened (half-span 7.6) so its legs leave the fins view; S02/S03/S04 checked in the new hall.

## Live camera fixes (user: "crooked and leaning to left"; phone: tree under the text)
- Idle sway accumulated yaw every frame (faster at 120 Hz) → camera wandered ~50° to a side wall. Now a bounded ±0.03 rad swing.
- Removed sideways lens shift (subject centred); Sync view straight-on; portrait lift −0.22 → −0.42 so the tree clears the text.
- User device numbers (?perf=1): laptop 120 fps (worst 16 ms, dpr 1.8); phone 57 fps (worst 27 ms, dpr 1.45).

## Round 28 (Astra review 6: empty hall 58.6 — "geometry calibration, not shader tuning")
- Hall rebuilt as a barrel vault (half-width 6, spring 2.6, crown 6.4, z −11.5…10.6) solved against target landmarks from the frozen
  S01 camera: rib feet at 8.5/20/32 % W (z 1.13/−1.82/−8.9), middle crown at frame top, root top 29.2 % (target 29 %).
- Ribs follow the vault (no free-standing gateways), intermittent glints; elliptical recessed skylight (rx 1.65, rz 1.1) at z −1.5,
  thin lip; vertical weathering streaks; floor rectangle; beam/spot moved under the skylight; camera clamped inside; fin row runs
  down the hall (needs S04 re-solve). r28b: thinner darker skylight throat, wall beams removed.
## User fixes (phone): DPR floor 1.3 (was dropping to 0.75 → blurry/blocky), reflector 512/640; connector z-fighting at joints;
  tab switch resets to each exhibit's default view; shaft anchor label shortened to fit; block hashes hidden <700 px; hero headline
  box re-fits after font load; loader tracing dots in a Web Worker; calmer hero/dive typography.

## Round 29 (Astra review 7, fresh chat: hall 60 · intact 70 · pipes 54 · broken 60 · fins 46)
- Bug: horizontal path bars' material halves ≠ thinned geometry → path core zero on them (broken path looked dashed). Fixed.
- Rear-depth light mask (−40 % concrete beyond z −4.5), rear rib glint −50 %, back fill light 14 → 6.
- Skylight reveal sits above the vault (no hanging lip), cool lit #9FBBD0; beam: bright origin, uneven falloff.
- Floor: reflection strength 2.5 → 1.7, wetness broken over ~0.5 m; exhibit light pools (amber under cubes, orange at fallen leaf).
- Pipes: right section −16 % (outlet inward), glass body opacity ~halved. Fallen leaf toward 21 % W with clear gap, pushed back.
- Root stem hotspot cut; intact edge glow toward #D5A65F; hot rim −35 %; fin outlines −60 %, edge strips rougher (pinpoints).
- r29b: floor pools widened toward the camera (were thin lines at grazing angle). KEEP r29.

## Round 30 (Astra review 8 on r29: hall 64 (+4) · intact 70 · pipes 56 (+2) · broken 69 (+9) · fins 50 (+4))
- Ceiling hotspot: throat point light removed; shaft wider (bottom 1.95); rib glints on shoulders only (±25 %).
- Broken: drop bar stretches into the fallen leaf (no mid-air end), leaf moved away from neighbour, core thinner/orange, contact pool tight.
- Pipes: one concentrated amber pool at ~80 % H under the cubes (wash removed). Fins: panes yawed −0.55 (first pane reads as a sheet),
  camera re-solved (near 9 %/84.5 %, far 79 %/66.5 %, hot #46 at 67 %). KEEP r30.

## Round 31 (Astra review 9 on r30: hall 65 · intact 71 · pipes 59 · broken 73 · fins 54)
- Reflection lookup shifted ~5 % toward objects (tree reflections up; pipes reflection partly up — a true mirror cannot reach
  the target's 80 % with tubes 54 % / feet 71 %; best physical camera would shrink the installation to 18–81 % W, rejected).
- Back bay −25 % more (side walls kept), beam top fade (no mark under the opening), gold top bevels, dull stem, healthy branches
  less glint, failed path core wider/brighter #FF9A35 with no gold edge glow, sparks at the contact corner, failed faces −22 %.
- Rib-foot floor "lanes" read as handrails → removed. KEEP r31 otherwise.

## Finish pass (after the still-matching freeze)
- Fallback, reduced motion, exhibit transitions, phone dive, worker loader, lazy 3D, case-study summaries, share cards, muted sound toggle.
- Final QA (1440×900, 412×846, 375×667): phone record now stacks above the measured panel — Sync/Wall/failed headlines had been
  hidden behind the taller panel. Short-phone sizing; work-list stage chips no longer overflow. No console errors on any size.
