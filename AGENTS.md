# Building an avatar

Read START-HERE.md and spec/PROFILE.md. Use the JSON examples as data. Keep to the draft version. Prefer a new file for each visitor. Test with node validate.mjs and node --test test/*.test.mjs. Check the appearance in motion, at rest and on a narrow screen. Keep a light fallback. Distinguish offline validation from a host accepting an avatar. Never publish on behalf of a creator without consent. For room and exit effect work see designs/README.md.

For the SDK preview, read [SDK.md](SDK.md). Keep the portable look separate from local style, finish and face options. Run `npm ci --ignore-scripts`, `npm test`, `npm run test:sdk` and `npm run studio:offline`. Preserve the basic two-argument renderer. Compare the four faces, two light styles and reduced motion on desktop and phone layouts. Never make a remote avatar select executable code.
