# Diamond3D Decompile Runner

Goal: fully decompile `viewer-esm` so runtime no longer depends on `/runtime/webgi-bundle.mjs`.

Use these files as the source of truth:

- `viewer-esm/docs/DECOMPILE-MATRIX.json`
- `viewer-esm/docs/DECOMPILE-MISSING.md`
- `viewer-esm/docs/DECOMPILE-ANCHORS.md`
- `viewer-esm/vendor/readable/bundle/unique/*.js`
- `viewer-esm/vendor/readable/bundle/runtime/app-runtime.full.js`

Working rules:

- Continue without asking unless blocked by destructive actions, secrets, legal ambiguity, or direct file conflicts.
- Prioritize `priority: 1`, then `priority: 2`, then the rest.
- Prefer `readable-only -> source-ready` before implementing missing exports from scratch.
- Keep runtime source under `viewer-esm/src/webgi/decompiled/`.
- Update `viewer-esm/src/webgi/decompiled/index.js` for every new source export.
- Re-run `npm run analyze-decompile-coverage` and `npm run locate-export-anchors` after each export group.
- Run `node --check` on all new or changed JS modules.
- Do not delete `vendor/` until `/runtime/webgi-bundle.mjs` is no longer needed and coverage/verification passes.
- Keep git commits/pushes explicit unless the user asks for them.

Completion criteria:

- `source-ready=569` or every remaining non-source-ready export has an explicit skip reason.
- `src/webgi/public-api.js` exports from local source, not `webgi`.
- Page runs without requesting `/runtime/webgi-bundle.mjs`.
- Jewel/diamond rendering, asset loading, material loading, renderer pipeline, and postprocessing are verified.
