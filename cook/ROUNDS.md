# Cook ledger: Sparsh Prajapati portfolio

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
