# Portable appearance • 0.1.0-draft.1

This profile is optional. A world can connect to [MXT8 Rooms](https://github.com/XEO-Protocol/mxt8-rooms-protocol) with no avatar support.

## Wire format

Use one UTF-8 JSON object, at most 8192 bytes. Producers must emit unique property names. Use the values of the parsed JSON object. Reject unknown fields at each level. Strings are case-sensitive.

- `version` must be `mxt8-avatar/0.1.0-draft.1`.
- `kind` is `light` or `figure`.
- `tint` is an sRGB colour of the form #RRGGBB, allowing either case. It colours a light or accents a figure.
- Only figures have `parts`, an ordered array of 1 to 32 records. Each record has exactly `joint`, `shape`, `at`, `size` and `colour`. Use the same colour syntax.
- `shape` is box, sphere, cone, cylinder, ring or gem. The cone and cylinder stand along Y, the cone points up, and the ring lies in XY. A gem is an octahedron. The ring's inner diameter is 80% of the outer diameter. Hosts can choose tessellation and shading.
- `at` is a three-number offset of the shape centre from the named joint. Each component is in [-0.75,0.75]. `size` is the full XYZ extent, each component in [0.005,1.5]. All numbers must be finite. Use metres, Y up, with the figure facing +Z. The origin is on the floor.
- In neutral pose, joint + at ± half size must stay inside X and Z [-0.8,0.8] and Y [0,2.2]. The reference validator allows 1e-8 m arithmetic tolerance. Never derive visitor collision size from this visual envelope.

| Joint | Neutral X | Y | Z |
| --- | ---: | ---: | ---: |
| body | 0 | 0.91 | 0 |
| head | 0 | 1.39 | 0 |
| leftHand | 0.37 | 0.92 | 0 |
| rightHand | -0.37 | 0.92 | 0 |
| leftFoot | 0.15 | 0.25 | 0 |
| rightFoot | -0.15 | 0.25 | 0 |

## Host behaviour

Unrecognised versions, malformed input, guest opt-out or missing support should resolve to a host light or native guest representation. A guest light has the same admission and travel rules as a figure. Motion and gestures belong to the host. A wave can be a raised right arm or the brightening of a light. Keep a static alternative.

Bound inputs before parsing, validate all peers and limit visible copies. No remote script, mesh, texture, font, URL, role, account, secret or durable visitor ID is part of this profile. Offer a preview before sharing. Keep personal data out of filenames and submissions. Independently hosted places require their own consent and admission. A door is never permission to forward someone’s data to a third party.
