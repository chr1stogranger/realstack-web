# realstack-web — repo-level Claude instructions

The marketing site at realstack.app (Vercel auto-deploy from `main`, so a push to `main` is live). White "paper" look; tokens and the rules for them are at the top of `src/App.css`.

## The "What's inside" map
- `src/FeatureMap.jsx` + `src/FeatureMap.css` draw it; **everything it says comes from `src/featureMap.js`**, a hand-written list for visitors. Each feature is `[name, one plain sentence]`; `x` / `y` / `r` place a product on the 1080 x 480 canvas; `MAP_LINKS` are the lines between products.
- Only features that are live for every customer. Never internal names, admin-only or beta features, anything limited to one book, the private family hub, or how a feature works underneath. The source to check a claim against is the internal map, `../loan-pipeline/feature-maps/`.
- The feature counts in the section's text come from the list, so adding a line updates them. More than about 12 features on one hub crowds the names around it: check the drawing after adding one.

## Product maps: keep them current (Chris 2026-12-03)
This site also has its own page in the internal map: `../loan-pipeline/feature-maps/realstack-web/` (admins read it on the Product Map tab in Ops). The public map is this repo's `src/featureMap.js`.

When a change here adds, removes, renames or visibly changes a user-facing feature, do this as part of the same work:

1. **Internal map** (in the `loan-pipeline` repo, whichever repo the feature was built in): add or update `feature-maps/<product>/<feature>.md` (one paragraph, then `Sub-features`, `How to get to it (user POV)`, `Driving it`, `Gotchas`), its line in that product's `README.md` index, and for a new feature its entry in a group in `feature-maps/map.meta.json`. Then run `node scripts/build-product-map.mjs` and commit `feature-maps/map.json` with it (a test fails when it is stale). Touch `PRODUCT-MAP.md` when a product, surface, integration or data flow changes. A removed feature gets its file and entries removed.
2. **Public map** (`realstack-web/src/featureMap.js`): **not during a session** (Chris 2026-12-07). The end-of-day job adds the day's shipped, visitor-worthy features once a day; see the global `~/.claude/CLAUDE.md` for its rules.
3. **Say so.** The final message names which maps were updated, or says why a map needed no change.

Work that no user would notice (refactors, fixes that restore the described behavior, infra) needs no map change.

## Hum, the hummingbird in the hero (added 2026-12-08)
- Hum is the RealStack brand mascot (Chris 2026-12-08; the robots stay the agents in Ops). `src/Hum.jsx` (`HumStage` wraps the hero and the stats bar; `HumLetters`, `HumWord`), `src/Hum.css`, and the flight in `src/humFlight.js` (plain DOM and one canvas, no library).
- He flies once on load and switches the page on as he passes. The flight finds things by data attribute, listed at the top of `Hum.jsx`: `data-hum="label|stack|grad|tag|btns|stats"` build the path, `data-hum-rx` is switched on when he passes, `data-hum-rb` starts hidden. **A new element in the hero that should wait for him needs `data-hum-rb` and `data-hum-rx`; one without them just shows.**
- **Nothing may stay hidden.** Every "starts hidden" rule hangs off `.hum-live`, which is set only when motion is allowed and the page opened at the top; a hidden tab, a missing mark or a throw ends in `revealAll()`. Keep that when changing it.
- Speed is `SPEED`, `T_MIN`, `T_MAX` at the top of `humFlight.js` (Chris picked the middle of two tries). Chris's placement calls: Hum sits LEFT of "stack", big; little space between the headline and "Keep your pipeline humming."; "humming." stays hidden until he flies past it. On a phone there is no room beside "stack", so he sits above the overline (`data-hum-top`).
- His colors are literal character colors in `Hum.jsx`. He is not in the brand kit yet (Chris: "Not yet").
