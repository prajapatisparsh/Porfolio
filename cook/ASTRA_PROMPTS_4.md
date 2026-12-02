# Astra prompts 4 (2026-12-02)

## Prompt A → 3D chat (the one that knows the hall and the concept images)
Make me an equirectangular environment map for reflections only (never seen directly), to use as a three.js scene.environment.

- Format: 2:1 equirectangular, 4096 x 2048 (2048 x 1024 is fine if that's the max), PNG or high-quality JPG. Must wrap seamlessly left-right.
- Content: the inside of the same dark concrete testing hall as the concept images, but stylised as a lighting rig:
  - A round, very bright cool-white skylight straight overhead (top of the image, centred, about 12–15° across).
  - Four to six large, soft-edged rectangular white "reflection cards" (like studio softboxes): two long horizontal ones high on
    the walls left and right, and two tall vertical ones. These are what make glass and metal show long highlight strips.
  - Everything else very dark blue-grey (#0b1016 to #1b2530), with faint concrete panel texture and a few dim cold highlights.
  - A faint warm amber glow low down on one side only (very subtle, #ffb224 at ~10% strength).
  - No objects, no people, no text, no lens flare, no fog.
- Tell me which direction (left/right/centre of the image) each card is, so I can rotate the map to line up with the camera.

## Prompt B → 3D chat
Make me a seamless, tileable grayscale texture for a wet industrial floor roughness mask.
- 2048 x 2048, PNG, must tile seamlessly in both directions.
- White = dry, rough. Black = wet, mirror-like puddle.
- Large irregular puddles (1/4 to 1/2 of the tile wide) with soft, uneven edges, plus some medium patches and fine speckle
  wear. About 35% of the area should be dark (wet). Add a few long faint streaks running in one direction (mop/drain marks).
- No perforations, no seams, no colour, no lighting, no text. Just the mask.
