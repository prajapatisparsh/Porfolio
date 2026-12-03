# Sparsh Prajapati · portfolio

Live at **[sparshprajapati.com](https://sparshprajapati.com)**. Sparsh Prajapati is a full-stack engineer at Cloudzent in Gurugram, India · [LinkedIn](https://www.linkedin.com/in/prajapatisparsh/) · [GitHub](https://github.com/prajapatisparsh) · [X](https://x.com/SparshP420)

A single-page portfolio built around one idea: **change one letter, watch the proof fail.**

The page opens in a dark 3D testing hall. The sentence at the bottom left is a real record in a
real SHA-256 Merkle tree, computed in your browser. Edit one character and the tree in the hall
breaks: the changed leaf drops, its path to the root lights up, and the recomputed root splits away
from the signed one. Undo heals it. Scroll and the floor opens; the camera drops down a shaft past
one ring per layer of the system behind that ledger (widget, edge, data, daily batch, Bitcoin anchor).
Below that are two case studies with working demos, an index of other work, the path so far, the
stack, and contact.

## What is real and what is simulated

| Thing | Status |
|---|---|
| Merkle tree, SHA-256 hashes, root mismatch in the hero | Real, WebCrypto in the browser |
| Consent widget language switching, tracker blocking | Real UI, local state, synthetic site |
| PII scan and masking (PAN, Aadhaar, salary) | Real logic on synthetic data; fake Aadhaar numbers pass the Verhoeff check |
| CRM chunked sync, cut and resume | Simulation, labeled as one |
| Lead scores, LLM fallback | Simulation with example data |
| RBAC export attempt, audit row, anomaly flag | Simulation with example data |
| Ed25519 signing, OpenTimestamps anchoring | Described, not executed in the page |

Nothing you type leaves the browser. The client in the CRM case study is not named.

## Stack

Next.js 16 (static export), React 19, TypeScript, React Three Fiber 9, three.js 0.187 (WebGL2),
drei, postprocessing, GSAP + ScrollTrigger + SplitText, Lenis, Tailwind 4.

The 3D renders with WebGL2 on purpose: WebGPU with custom materials and postprocessing is not yet
reliable across browsers, and the scene has to run on laptops with integrated graphics.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
```

Useful views while working:

- `/?sections=1` renders only the content sections (fast, no hall)
- `/?vignettes=1` shows the eight small 3D vignettes
- `/?shot=S01&still=1` renders a fixed camera preset (S01 to S04, S07) for comparison stills

## How it was made

The look was matched against concept frames generated for this project (`cook/refs/`), rendered
from fixed camera presets, compared side by side, and scored each round by reviewers who saw only
the images. The run log with every round, score and decision is in `cook/ROUNDS.md`.

Honest numbers: reviewer scores for the hall stills sit around 60 to 80 out of 100 per category
against the concept frames, with materials (wet floor, glass thickness) the weakest. Frame times
on real GPUs have not been measured in this environment (it has no GPU); stills were rendered with
a software renderer at about 2 minutes each.

## Credits

See `/credits` on the site. Textures from ambientCG (CC0). Fonts: Archivo, Geist, Geist Mono,
Noto Sans (SIL OFL). Everything else, including the perforated floor, the concrete panel layout,
the brushed metal and every exhibit, is made in code.

## Load and chaos testing

`chaos/run.sh` serves the static build from nginx in Docker (HTTP/2, TLS, production cache headers), breaks that
container with [Pumba](https://github.com/alexei-led/pumba) while Chromium loads the page, and times every loader stage
with `chaos/probe.mjs` (first loader paint, 3D code, textures, ready, loader gone).

```bash
npm run build && chaos/run.sh              # clean, 4g, 3g, lossy, stall, restart, kill
```

It passes when the loader always leaves (live hall or poster), the screen is never blank, and a clean load has no
errors. Where the kernel has no netem (some sandboxes), latency and bandwidth come from Chrome's throttling instead.
The app leaves performance marks for each stage (`hall:textures`, `hall:compiling`, `hall:ready`, `loader:gone`),
visible in DevTools' Performance panel.
