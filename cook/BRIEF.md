# Brief: Sparsh Prajapati portfolio

Target: a single-page portfolio that shows off top-tier UI and backend skill. Stack: Next.js + TS, React Three Fiber, three.js WebGPU/TSL with WebGL2 fallback, GSAP + ScrollTrigger + SplitText, Lenis, Tailwind.
Concept: D hybrid: an immersive 3D opening (360° environment you can drag to orbit, a + c) that dives through the stack layers, then Autopilot-grade editorial case studies, HUD throughout.
References: cook/refs (bricelab.dev, aegis-experiment.vercel.app, launch.joinautopilot.com) + own research (cook/RESEARCH.md). Same quality, own style. Never copy one element 1:1.
Bar: composition 9, light 9, color 9, materials 9, detail near/far 9, motion 9 (out of 10; references ~8.5). Perf: 60fps desktop, smooth on mid phones, keyboard + reduced-motion support.
Calibration offset: none yet.
Rules: assets: search the internet first (X, Reddit, HN, CC0 libraries), code-made only as fallback; credit everything. No sound. Dark. HUD mono labels allowed, only in the HUD. Slop bans: purple gradients, glowing orbs, generic AI look, beige, random serif, decorative particles without meaning. No backend services for now.
Content: resume PDF (Sparsh_Prajapati_Resume_2pg_updated.pdf). Job hunting is secondary; the main goal is to show skills.
Time: floor 18h of build rounds after the plan is approved. Started: not yet (waiting on plan approval).
Approval: user override of Cook "never ask": NOTHING gets built until the user approves the written/visual plan. After approval: autonomous rounds, stills sent every round.
Skills: cook + anthropic-skills:frontend-design (gpt-taste requested but not installed).
Deliverable: the site in this repo, pushed to claude/stoic-davinci-cvovrj. Deploy to Vercel only after user OK.
Decisions (user, 2026-12-01): accent sodium amber #FFB224. No photo. Screenshots of live project sites allowed (cook/assets/shots). Links: github.com/prajapatisparsh, linkedin.com/in/prajapatisparsh, x.com/SparshP420. Phone stays off the site. bherubakshmithaiwala.com is down (Cloudflare 530), so no screenshot.
Permissions: download CC0/free-licensed assets yes, push to branch yes, publish/deploy no (ask).
User's words: "it should be really fucking great in UI", "research the fuck out of the internet. We want the best out of the best", "360 styl", "dont build anything without taking approval from me or explaining to me what u are building", "first look everywhere only then fall back to code based assets".
Plan: v2 (cook/PLAN.html). Story approved by the user 2026-12-01; v2 adds the Astra review fixes and small vignettes beside text. Build starts on the user's "go".
Second opinion: the user can relay any prompt to another agent (Astra, models such as Astra 6.2) at any point, and Astra can also make assets. Use it for fresh-context critique and target images. Astra review #1 is saved in cook/ASTRA_REVIEW_1.md.
User's words (2026-12-01): "can u add such similar animation in the footer or middle that are beside texts ... not so big as this one but small".

## Time rule (user, 2026-12-02)
The 18-hour floor counts ACTIVE development time, not wall clock. Idle stretches (waiting on the user or Astra, usage-limit
pauses, overnight) do not count. Measured by cook/scripts/active_time.py from the session logs (gaps > 15 min excluded).
Sound effects still come last, after 18 active hours.

## Decision (user, 2026-12-02, ~11.9 active h): stop still-matching
3D look frozen at r31 (Astra scores: broken 73, intact 71, hall 65, pipes 59, fins 54). Remaining time goes to the real experience:
1. Finished feel on real devices: smoother exhibit transitions; cinematic scroll dive on phones; graceful no-WebGL fallback;
   reduced-motion end to end; final first-load speed pass. Plus every bug the user reported.
2. Content for recruiters: what/why hard/result in 10 s per case study; résumé link, contact, social cards (LinkedIn/X).
3. Sound: Astra sound.ts, muted by default, clear toggle.
4. Final QA sweep desktop + phone, then hand to the user for sign-off.
