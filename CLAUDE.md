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

## Hum, the hummingbird in the hero (added 2026-12-08, current flight 2026-12-09)
- Hum is the RealStack brand mascot (Chris 2026-12-08; the robots stay the agents in Ops). `src/Hum.jsx` (`HumStage` wraps the hero; `HumLetters`, `HumWord`), `src/Hum.css`, and the flight in `src/humFlight.js` (plain DOM and one canvas, no library).
- **The flight (Chris 2026-12-09, his third call that day; the first had him start right of "pocket." and he took it back):** he perches just LEFT of "The full", facing the words. On load he lifts off at once and **hovers for two seconds, bobbing up and down twice** (`HOVER_MS`, `BOBS`), so there is time to read the headline; "in your pocket." takes its color letter by letter as he lifts (`data-hum-cue="lift"`). Then "Keep", "your", "pipeline" (`HumBeats`, dim until then) light up one beat apart (`data-hum-cue="beat"`, `BEAT_MS`), the last a beat before he reaches "humming.": he drops down the left side to that line and shoots across it left to right, and each letter of "humming." appears as his tail clears it. Then he climbs the right side, comes back over the top and swings round behind his perch to land facing the words (where there is no room behind it he comes straight in and turns on the spot, `pivot`). Cues run off the frame clock (`buildCues` / `runCues`), not `setTimeout`. Nothing else waits for him: the subtitle, buttons and chips are on the page from the start.
- The flight finds things by data attribute, listed at the top of `Hum.jsx`: `data-hum="label|top|stack|grad|word"` build the path, `data-hum-rx` is switched on when he passes, `data-hum-wake` waits for his tail (the "humming." letters), `data-hum-all` is on once everything inside it is, `data-hum-rb` starts hidden (unused today, still supported).
- **Nothing may stay hidden.** Every "starts hidden" rule hangs off `.hum-live`, which is set only when motion is allowed and the page opened at the top; a hidden tab, a missing mark or a throw ends in `revealAll()`. Keep that when changing it.
- Speed is `SPEED`, `T_MIN`, `T_MAX` at the top of `humFlight.js`, with `WAIT_MS` / `LIFT_MS` / `HUM_MS` for how soon he leaves (Chris: "immediately starts flying"); `mkPace` makes him fastest on the shot across and easy on the way home. Other placement calls from Chris: big bird; little space between the headline and "Keep your pipeline humming.". On a phone there is no room left of "The full", so he sits top left above the overline (`data-hum-top`). A hovering bird never rolls over to turn round: use `pivot`.
- **The split words must paste once.** The letters on screen are the real text; the screen-reader copy is CSS (`.hum-sr::before { content: attr(data-text) }`), never a second copy in the page text.
- His colors are literal character colors in `Hum.jsx`. He is not in the brand kit yet (Chris: "Not yet").

## Value strip under the hero (2026-12-09)
- Chris 2026-12-09: visitors care what the product does, not the loan counts. The pastel box under the hero is `VALUE_POINTS` in `src/App.jsx` (Mortgage calculator, Mortgage CRM, Refi Hunter, Marketing; `.value-bar` in `App.css`), with the old numbers as one small line under it (`.value-proof`) and in About. A point there must be live for every customer.
