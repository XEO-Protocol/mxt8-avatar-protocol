# Your door, your departure effect

The world you are leaving chooses what opens. A trip from Summer into Rick’s Garage starts with liquid glass. Walk back from the garage and you see its illustrated green vortex. A visitor’s appearance travels separately where supported. It cannot select another operator's code.

## Working source and demo

- [Full portal kit with both animations](https://github.com/XEO-Protocol/mxt8-rooms-protocol/tree/v0.1.0-draft.3/portals)
- [Summer liquid glass](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/v0.1.0-draft.3/portals/three/liquid-portal.mjs)
- [Rick’s illustrated vortex](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/v0.1.0-draft.3/portals/three/garage-green-portal.mjs)
- [Copper Rings starter](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/v0.1.0-draft.3/examples/animated-portals/copper-rings.mjs)

Clone that release of the Rooms repository. Read portals/README.md. Use its two-studio demo to compare both directions. Duplicate Copper Rings under a new name and register the factory in the demo’s local styles. Keep the original licences with any source you reuse.

## Design the experience

1. Start with the opening in metres. Centre the frame on the threshold, local +Z inward, Y up. Keep the hinge and the shimmering surface separate. Measure the narrowest usable lane.
2. Choose one motif from your space. In a record shop, thin concentric grooves could grow like the rings of a record. In a gallery, the opening could unfold like a mount. Keep the destination legible and give the light somewhere to land.
3. Animate from the host's reversible opening progress. In the four-second reference, the leaf moves first, ignition starts at 35%, reveal runs from 44% to 90%, then the field settles. Use the same timeline backwards on close. Motion-off should leave a stable, identifiable opening.
4. Keep the route and the artwork separate. The server or local host decides whether an opening is usable. A shader never chooses the destination or grants entry. Confirm the active opening again at crossing. Preserve an exit after it expires.
5. Test approaching from either side, cancelling mid-open, expiry during an approach, two visitors crossing, loading failure and phone layout. A screenshot used as a window should be labelled as a preview. Reserve live paired cameras for integrated scenes.

## Different-sized doors

Use the [Bubble creator guide](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/main/portals/BUBBLE.md) and [geometry profile](https://github.com/XEO-Protocol/mxt8-rooms-protocol/blob/main/spec/APERTURES.md). Each side can have a different frame. The agreed shape stays fixed even as the light moves. Run the unequal-door demo in the Rooms repository and test both directions before enabling walking.

## A portable effect recipe

[This sample](afterglow.portal.json) is a recipe for a compatible host. Choose a local style ID from `summer-liquid`, `garage-green` or `bubble`. The [Bubble recipe](bubble.portal.json) needs a host with the Bubble factory installed. Older hosts can keep their local effect when a recipe is unsupported. The small [adapter](portal-preset.mjs) validates the recipe and wraps a trusted factory. Use it with the current Rooms demo and a parsed JSON object. Only a factory that enforces the agreed shape can receive a negotiated pair.

```js
import {summerLiquid, garageGreen} from './portals/three/styles.mjs';
import {preset} from './portal-preset.mjs';
import {bubble} from './portals/three/bubble.mjs';
const style = preset(recipe, {summerLiquid,garageGreen,bubble});
// Supply style to mountDoor in the departure world.
```

A preset can change the resting circulation speed and the strength of the glow or projected light. To change the silhouette, author the shader itself in the source world. Share its revision with the [design card](README.md). Other operators may elect to adopt reviewed source locally. Never import an arbitrary URL from a card.
