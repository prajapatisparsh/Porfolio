# 3D parts (Sculta)

Solid props for the hall are written as [Sculta](https://github.com/wrong-nebula/sculta) scripts here and built to
`public/models/*.glb` with `npm run models`. Sculta runs through `npx` at a pinned version; it is a build-time tool
only (GPL-3.0) and never ships in the site. Only the meshes it outputs are published.

| Script | Output | Used in |
| --- | --- | --- |
| `pipe-stand.sculta` | `public/models/pipe-stand.glb` | `src/scene/exhibits/Pipes.tsx`, the four stands |
| `pipe-flange.sculta` | `public/models/pipe-flange.glb` | `src/scene/exhibits/Pipes.tsx`, the two pipe ends at the cut |

## Adding a part

1. Write `assets/3d/<name>.sculta`. Z is up and units are metres. The .glb export turns it Y-up (`[x, z, -y]`).
   `npx -y sculta-3d@0.4.6 spec` prints the language reference.
2. Preview without the site: `npx -y sculta-3d@0.4.6 eval --strict --critique --render /tmp/<name>.png assets/3d/<name>.sculta`
   (four views, milliseconds). `--strict` fails on geometry that is not watertight.
3. Add it to the `models` script in `package.json` and run `npm run models`.
4. In the scene: `const geometry = useLoader(GlbMeshLoader, "/models/<name>.glb")` (`src/scene/glbMesh.ts`), with one
   of the hall's own materials. `GlbMeshLoader` reads the first mesh only (position, normal, uv, index) and keeps
   GLTFLoader out of the bundle.
5. Check it in a still: `node cook/scripts/stills.mjs <round> S02` with the dev server on :3000.

Sizes shared with the scene (pipe radius, heights) are scalars at the top of each script; keep them in step with the
constants in the component.
