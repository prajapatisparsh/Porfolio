# Shots

Every shot renders at 1672x941 (refs are 1672x941), from a fixed camera preset in `src/scene/shots.ts`, via `?shot=S0N&still=1`.

| Shot | Ref | Shows | Camera | Take from it | Watch for |
|---|---|---|---|---|---|
| S01 | R01 | Hall wide, Merkle tree (7 blocks, 3 levels) under the oculus beam | eye level ~1.6m, ~35mm, looking at the tree, slightly below center | blue-black palette, single cold beam with haze, wet perforated floor with long streak reflections, concrete wall panels with tie holes, steel arched ribs, amber thin bevel edges, block faces dark matte with fine grain | reflections must streak vertically; beam must have visible dust and soft edges; amber must glow without blowing out |
| S02 | R02 | Exhibit 2: two glass pipes on stands, amber chunks waiting at the break | eye level, frontal, pipes span the frame | glass thickness and rim highlights, amber cubes emissive with internal glow, warm reflection pool on the floor | glass must read clear not grey; break gap must be clean |
| S03 | R03 | Verification failed: tampered leaf tilted + hot, amber path lit to root, new root split away | low, close, slight dutch, shallow depth | hot amber emissive face with texture, glowing path segments only on the tampered path, sparks on floor | do not over-bloom; untouched blocks stay cool |
| S04 | R04 | Exhibit 3: long wall of vertical glass plates receding, one plate glowing red-amber with a slot | three-quarter, low, wall recedes right | glass plate edges catching light, perspective rhythm, single warm plate and its reflection | plates must not look like flat planes; edges need highlights |
| S05 | R05 | Equirect panorama of the empty hall | 360 env | used as environment map and as the room reference for every angle | seam at the top is broken in the ref; ignore the ceiling band |

Mobile and UI shots get added once the editorial sections exist (U01.. at 1440x900 and 390x844).
