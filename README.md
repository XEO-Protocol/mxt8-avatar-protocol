# MXT8 Avatar Protocol

**[Try the Avatar SDK and Studio](SDK.md)** · Preview branch · Four faces, Pearl and Orbit, hand poses and optional companions. Run `npm ci --ignore-scripts`, then `npm run studio`.

**[Make your first avatar](START-HERE.md)** · [Specification](spec/PROFILE.md) · [Share a design](designs/README.md) · [Rooms and portals](https://github.com/XEO-Protocol/mxt8-rooms-protocol)

A small, optional appearance format for visitors to independently operated worlds. Come as a floating light, build a tiny 3D character, or teach an agent to generate one. No account, network service or shared game engine is required to create a file.

Draft 0.1.0-draft.1 supports a coloured light or up to 32 geometric parts attached to six animated joints. The optional Three.js adapter groups geometry per joint. This version covers appearance. It makes no claim about identity, ownership, player permissions, voice, arbitrary model files, or continuity between independent servers.

| Example | Try changing |
| --- | --- |
| [Floating light](examples/light.json) | Colour of the aura |
| [Pip](examples/pip.json) | Brass cap, porcelain body or face lights |
| [Vesper](examples/vesper.json) | Ears, violet shell or silhouette |

Use Node 20 or later. No install step or external dependency for offline checks.

```sh
node --test test/*.test.mjs
node validate.mjs examples/pip.json
```

Host applications can import [the validator](avatar.mjs) and [the renderer](three-avatar.mjs) separately. When a host declines a design it can render a local light. The host controls admission, moderation, resource budgets and whether guests share appearances. A valid file grants no privileges.

## Contributions and rights

Discuss format changes in an issue. For patches include a round-trip example, tests for failure cases and a fallback. Share community designs from your own repository using the [design guide](designs/README.md). Do not submit credentials, private media or third-party work without rights.

Code and JSON examples use the [MIT licence](LICENSE). This specification, guides and original prose use [CC BY 4.0](CC-BY-4.0.txt). Credit MXT8 Avatar Protocol contributors, link to this repository and the licence, and indicate changes. Linked projects retain their own licences. Names and marks remain with their owners.
