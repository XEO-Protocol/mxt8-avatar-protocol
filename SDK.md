# MXT8 Avatar SDK preview

Add a recognisable visitor to a Three.js world, then decide how your world interprets that visitor. A glass light can become an inked character in a game and turn back into glass on return. The original appearance stays intact.

## Choose a face

With Node 20 or later, run these commands from this checkout.

```sh
npm ci --ignore-scripts
npm run studio
```

Open [Avatar Studio](http://127.0.0.1:8197/) on the same machine. Alternatively run `npm run studio:offline` and open `dist/Avatar-Studio.html` in a WebGL 2 browser. That single file contains the renderer, local demo and licences. The studio has no account, analytics, microphone or remote assets.

Compare Pearl and Orbit. Use a single tint to compare silhouettes, wave, smile, spin, switch to Toon and try Pause motion. Choose **Save design** to download a local preset. A saved preset contains a portable `look` plus three local choices. Only the inner `look` is an avatar file.

| Option | Available choices |
| --- | --- |
| Face | `classic` for white-rimmed eyes, `miso` for soft ovals, `nova` for star reflections, `echo` for light bars |
| Light style | `pearl` or `orbit` with two trails |
| Host finish | `glass`, `toon` or the original lightweight `simple` renderer. Simple uses one local fallback appearance without the custom eyes or trails. |
| Figure | [Pip](examples/pip.json), [Vesper](examples/vesper.json) or an original [validated figure](spec/PROFILE.md) |

## Add a guest

Copy [sdk.mjs](sdk.mjs), [lights.mjs](lights.mjs), [avatar.mjs](avatar.mjs), [three-avatar.mjs](three-avatar.mjs) and the [licence](LICENSE) together. Import your own Three.js module. The Studio uses Three.js 0.185.0. No second renderer or animation loop is needed.

```js
import { createAvatarSDK, fallback } from './sdk.mjs';

const kit = createAvatarSDK(THREE, { face:'miso', finish:'glass' });
const choice = { look:{ ...fallback, tint:'#ffb43d' }, style:'orbit' };
const body = kit.create(choice);
scene.add(body.root);
body.root.position.set(0, 0, -2);   // floor in metres, Y up, facing +Z

// In your existing loop, use elapsed seconds.
function updateGuest(seconds, moving, wave, reducedMotion) {
  body.update(seconds, { moving, wave, motion:!reducedMotion });
}

// On departure
function removeGuest() { body.dispose(); }
```

Use `randomGuest()` to choose one of six tints and either light style. `selection(value)` normalises a local choice, accepts the earlier group field `light` and falls back safely on malformed looks. A native guest or a declined look can use `kit.create()`. For a local Studio preset use `const design = readDesign(text)` then `createAvatarSDK(THREE, design).create(design)`. Keep host settings under your control. Load external avatar files with `parse(text)` after checking file size and decoding UTF-8 as described in [Start here](START-HERE.md). A saved choice never implies permission to share.

## Motion and roles

- Pass the same elapsed clock to all views of a guest. Set root position and yaw from the smoothed physical pose. A portal projection may scale the visual root. Keep that scale out of collisions, headcounts and the next network update.
- Lights blink and glance. The rising edge of `wave` starts a greeting. Pass `false` to rearm it. Set `expression:'smile'` for happy lids, `pitch` in radians and `speech` in [0,1] for an optional local mouth cue. A guide can use the envelope of an approved local recording. No speech, history, identity or role travels in the profile.
- Figures accept `hand:'leftHand'` or `'rightHand'` while a consenting pair is alongside. Pass `null` on release, at a narrow opening or in a line. The reference spacing of 0.94 m fits Pip. Check your own mitten size and clearance. Give an unoccupied hand its wave back on release.
- `kit.follower(choice)` creates a smaller companion visual. After the host admits it, attach its root and call `update(seconds,{owner:{x,z,yaw},behind,visible,clear})`. Supply physical camera yaw, a local clearance predicate and the desired formation. Remove it immediately on withdrawal or expiry. The host must manage admission and ownership. A resident greeter stays in its own world. A visitor can separately invite a companion and choose whether to show its appearance.
- For a group, keep both chosen bodies while two humans hold hands. In larger groups replace follower figures with one light each. Restore their chosen bodies on release. Do not create another human session for a companion. The [Rooms SDK example](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/preview/avatar-sdk-20261215/spec/AVATAR-SDK.md) covers the handoff.

## Test and adapt

Run `npm test` for the original offline checks and `npm run test:sdk` for the Three.js rigs. The base profile version and two-argument `createAvatar(THREE, look)` API stay unchanged. Keep your own look parser strict. To add a local visual design, edit the closed face list and local shader in `lights.mjs`, then add its label and colour to the Studio. Never load a shader, module or URL specified by a visitor.

This preview covers rendering and examples. It does not sign a person in, synchronise private memory, run an AI or provide a public multiplayer service. Each destination decides which capabilities it offers and whether a visitor or companion is admitted.
