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
2. **Public map** (`realstack-web/src/featureMap.js`, the "What's inside" section on realstack.app): add the feature only when it is live for every customer and worth telling a visitor. One short name and one plain sentence about what the person gets. Never internal names, admin-only or beta features, anything limited to one book, or how it works underneath. A push to `main` there goes live, so ask Chris before pushing it.
3. **Say so.** The final message names which maps were updated, or says why a map needed no change.

Work that no user would notice (refactors, fixes that restore the described behavior, infra) needs no map change.
