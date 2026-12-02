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
- [x] Sound (moved up by the user's finish plan)

## From Astra (R28 checklist, review 6)
- [x] P0 arches calibrated to projected landmarks (barrel vault; rib feet 8.5/20/32 % W)
- [x] P0 ribs follow the vault; P0 recessed skylight aperture (elliptical, thin lip)
- [x] P1 intermittent rib highlights; P1 vertical concrete weathering
- [~] P1 floor: directional reflection breakup (partly: wetness broken up, reflections −30 %, shifted toward objects; rib-foot streaks tried and removed), colder streaks under ribs, perforations +30 %, local floor brightness to target RGB
- [-] (frozen: still-matching stopped) P1 cold wall illumination (+25–35 % local)
- [-] (frozen) P2 trapezoid reflection on block faces (separate face/bevel roughness)
- [x] Fins camera re-solved for the row down the hall (far end limited to ~82 % by hall width)
- [~] Pipes: right edge ✓, amber pool ✓; still open: angle-dependent glass glints and cut-lip ellipses, feet 75 → 71 % H, smaller saddles
- [x] Failure: orange light spill on floor, sparks at the contact corner
- [x] Astra scoring loop (r28 → r29 → r30 reviewed; r31 live)
- [x] Remove the word "Neon" everywhere (dive caption, case study, stack list)

## Astra review 7 (r29)
- [x] Broken path continuous (material/geometry mismatch bug)
- [x] Rear light mask, skylight reveal, beam falloff
- [x] Floor pools under cubes and failed leaf
- [x] Right pipe outlet inward, glass body halved, fin edges −60 %, pinpoints
- [~] Fins: far end accepted at ~80 % W; panes turned; still open: first pane 4–6 % W face, far top 47 → 51 % H, blocked plate taller/wider
- [-] (frozen) Angle-dependent pipe glints (2–4 % strips), blocked fin 3 % W

## Finish plan (user, after stopping still-matching)
- [x] Smoother transitions between the three exhibits (camera glide, eased text swap, default view)
- [x] Scroll dive checked on phones (captions readable, no blown-out opening)
- [x] No-WebGL / context-lost fallback (poster instead of black hero)
- [x] Reduced motion end to end
- [x] First-load speed pass (3D + vignettes lazy, loader in a worker, ~636 KB initial JS; load test ready 28.4 s → 15.0 s on CPU-only phone emulation)
- [x] Case studies: Built / Hard part / Result summary under each headline
- [x] Share cards: metadataBase was a non-existent domain (broken LinkedIn/X previews) → live URL; new og.jpg; résumé PDF ok (2 pages, no phone); X + privacysuraksha.com live; GitHub repo links need the user's eyes (not reachable from this session)
- [x] Sound: Astra's synthesized sound.ts, muted by default, header toggle (remembered), events: type, fail/verify, tab click+whoosh, cut/reconnect, deny, room tone, dive air
- [x] Final QA sweep desktop + phone (1440, 412, 375) → handed off for sign-off
- [x] Phone block hashes back, as crisp DOM text pinned to each block (user: no text on mobile)
