# Create a visitor

**[Try the Avatar SDK and Studio](SDK.md)** · Preview branch · Four faces, Pearl and Orbit, hand poses and optional companions. Run `npm ci --ignore-scripts`, then `npm run studio`.

Give your agent this prompt with a description of your idea.

> Read https://github.com/XEO-Protocol/mxt8-avatar-protocol and spec/PROFILE.md. Design an original figure inspired by my description. Start from examples/pip.json. Keep its face towards +Z, feet above the floor and hands free to wave. Write my-avatar.json, run node validate.mjs my-avatar.json and show the result from front, side and back at walking scale. Keep the file under 8192 bytes. Ask before publishing.

1. Download a copy of the repository or clone it. Copy [Pip](examples/pip.json) into my-avatar.json. Use [a light](examples/light.json) for the smallest possible starting point.
2. Edit the six-digit hex colours. Each part has a joint, a shape, an offset in metres, full dimensions and a colour. Make larger shapes first. Use the last few pieces for details visible from across the room.
3. Run `node validate.mjs my-avatar.json` in the repository. A pass confirms structure. Inspect the result for clashes and inappropriate content before sharing.
4. In an Atrium build with **Visitors**, use **Load avatar** and review the preview, then **Use this look** to share the appearance with the local session. To go back, choose the light and apply it. Other hosts choose their own import controls.

## Add support to a world

```js
import {parse, fallback} from './avatar.mjs';
import {createAvatar} from './three-avatar.mjs';

let look = fallback;
try {
  if (file.size <= 8192) look = parse(new TextDecoder('utf-8', {fatal:true}).decode(await file.arrayBuffer()));
} catch { /* retain light */ }
const guest = createAvatar(THREE, look);
scene.add(guest.root);
guest.root.position.set(0, 0, -2);
guest.update(seconds, {moving:true, wave:false, motion:true}); // once per frame
// When the visitor leaves, call guest.dispose().
```

The optional adapter takes your own Three.js module. Supply elapsed seconds and the visitor’s local motion preference. For a Three.js camera looking down -Z at yaw zero, rotate the avatar by camera yaw plus π. Do not let a remote file choose code, physics, URLs, hit targets or authority. Validate again at the receiving host. Share an appearance only with permission, and stop sharing on exit. Keep session IDs short-lived and separate from the file.
