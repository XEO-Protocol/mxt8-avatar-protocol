# Your door, your departure effect

The world you are leaving chooses what opens. A trip from Summer into Rick’s Garage starts with liquid glass. Walk back from the garage and you see its illustrated green vortex. A visitor’s appearance travels separately where supported. It cannot select another operator's code.

## Working source and demo

- [Current portal kit and two-studio demo](https://github.com/XEO-Protocol/mxt8-rooms-protocol/tree/main/portals)
- [White glow and Deep space factories](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/main/portals/three/bubble-styles.mjs)
- [Summer liquid glass](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/v0.1.0-draft.3/portals/three/liquid-portal.mjs)
- [Rick’s illustrated vortex](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/v0.1.0-draft.3/portals/three/garage-green-portal.mjs)
- [Copper Rings starter](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/v0.1.0-draft.3/examples/animated-portals/copper-rings.mjs)

Clone the current Rooms repository. Read `portals/README.md` and run `npm ci --ignore-scripts` and `npm run portals`. Use its two-studio demo to compare both directions. Duplicate Copper Rings under a new name and register the factory in the demo’s local styles. Keep the original licences with any source you reuse.

## Design the experience

1. Start with the opening in metres. Centre the frame on the threshold, local +Z inward, Y up. Keep the hinge and the shimmering surface separate. Measure the narrowest usable lane.
2. Choose one motif from your space. In a record shop, thin concentric grooves could grow like the rings of a record. In a gallery, the opening could unfold like a mount. Keep the destination legible and give the light somewhere to land.
3. Animate from the host's reversible opening progress. In the four-second reference, the leaf moves first, ignition starts at 35%, reveal runs from 44% to 90%, then the field settles. Use the same timeline backwards on close. Motion-off should leave a stable, identifiable opening.
4. Keep the route and the artwork separate. The server or local host decides whether an opening is usable. A shader never chooses the destination or grants entry. Confirm the active opening again at crossing. Preserve an exit after it expires.
5. Test approaching from either side, cancelling mid-open, expiry during an approach, two visitors crossing, loading failure and phone layout. A screenshot used as a window should be labelled as a preview. Reserve live paired cameras for integrated scenes.

## Different-sized doors

Use the [Bubble creator guide](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/main/portals/BUBBLE.md) and [geometry profile](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/main/spec/APERTURES.md). Each side can have a different frame. The agreed shape stays fixed even as the light moves. Run the unequal-door demo in the Rooms repository and test both directions before enabling walking.

When a world has no physical doorway, measure a [freestanding threshold](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/main/portals/BUBBLE.md#worlds-without-doors) with a clear landing. The operator may omit the hinge, draw an original exit or choose one of the example presets. Each end controls its own appearance.

## A portable effect recipe

Choose a recipe to use an installed effect. You can change your departure side independently.

| Recipe | Effect ID | Appearance |
| --- | --- | --- |
| [White glow](door-glow.portal.json) | `door-glow` | A soft moving edge inset from the smaller opening, with white light filling the frame. [See both sides](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/main/portals/BUBBLE.md#white-glow). |
| [Deep space](deep-space.portal.json) | `deep-space` | A pearl bubble surrounded by faint stars. Sideways movement reveals three layers of depth. [See the preview](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/main/portals/BUBBLE.md#deep-space). |
| [Bubble](bubble.portal.json) | `bubble` | A rounded passage in a flowing nacre surround. |
| [Afterglow](afterglow.portal.json) | `garage-green` | The green vortex with custom speed and spill. |

For the original liquid glass, copy Afterglow and change its `effect` to `summer-liquid`.

The [adapter](portal-preset.mjs) validates the recipe and wraps a locally installed factory. In a current Rooms checkout, place the adapter next to `portals/` and pass a parsed JSON recipe to `preset`. Only factories that enforce the agreed opening can receive a negotiated pair. The original full-size styles take a single frame. If a host lacks the selected effect, keep a compatible local effect or use the ordinary exit.

```js
import { summerLiquid, garageGreen } from './portals/three/styles.mjs';
import { bubble } from './portals/three/bubble.mjs';
import { deepSpace, doorGlow } from './portals/three/bubble-styles.mjs';
import { preset } from './portal-preset.mjs';

const style = preset(recipe, { summerLiquid, garageGreen, bubble, deepSpace, doorGlow });
// Supply style to mountDoor in the departure world.
```

A preset can change the resting circulation speed and the strength of the glow or projected light. To change the silhouette, author the shader itself in the source world. Share its revision with the [design card](README.md). Other operators may elect to adopt reviewed source locally. Never import an arbitrary URL from a card.
