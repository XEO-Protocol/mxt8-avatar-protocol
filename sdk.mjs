// Host API for the optional MXT8 Avatar SDK. Only "look" is a portable profile.
// All options (including the face and host finish) are local choices.
import { fallback, parse, validate } from './avatar.mjs';
import { createAvatar } from './three-avatar.mjs';
import { createLight, faces } from './lights.mjs';
export { fallback, parse, validate, faces };
export const styles = Object.freeze(['pearl','orbit']);
export const finishes = Object.freeze(['glass','toon','simple']);
export const tints = Object.freeze(['#64ffde','#ffb43d','#b48aff','#ff6897','#52bcff','#a6f45c']);

export function selection(input = {}) {
  let look;
  try {
    look = structuredClone(validate(input?.look));
  } catch {
    look = { ...fallback };
  }
  // "light" is the older group snapshot hint. A role, script, URL, token or
  // account on the envelope must never leak out of this conversion.
  return { look, style: (input?.style ?? input?.light) === 'orbit' ? 'orbit' : 'pearl' };
}

// Local Studio design files are presentation presets. Use parse() instead
// for portable visitor files. No other keys or remote resources are accepted.
export function readDesign(text) {
  if (typeof text!=='string'||text.length>8192||new TextEncoder().encode(text).length>8192)
    throw Error('Expected a small local studio preset');
  const data=JSON.parse(text);
  if (!data || Object.keys(data).sort().join(',')!=='face,finish,look,style' ||
    !faces.includes(data.face)||!styles.includes(data.style)||!finishes.includes(data.finish))
    throw Error('Unknown studio preset');
  validate(data.look);
  return data;
}

export function randomGuest(random = Math.random) {
  const pick = list => list[Math.floor(random() * list.length)] ?? list[0];
  return { look: { ...fallback, tint: pick(tints) }, style: pick(styles) };
}

export function createAvatarSDK(THREE, { face = 'classic', finish = 'glass', motion = true } = {}) {
  if (!faces.includes(face) || !finishes.includes(finish)) throw new Error('Unknown local face or finish');
  function create(input) {
    const {look,style} = selection(input);
    const rig = look.kind === 'light' && finish !== 'simple'
      ? createLight(THREE, look.tint, style, face, finish === 'toon')
      : createAvatar(THREE, look, {toon:finish === 'toon'});
    let disposed = false;
    return {
      root: rig.root,
      update(seconds, state = {}) {
        if (disposed) return;
        rig.update(Number.isFinite(seconds) ? seconds : 0,
          motion ? state : { ...state, motion:false });
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        rig.dispose();
      },
    };
  }

  // Factories compatible with Rooms examples/visits/bodies.mjs.
  const avatar = look => create({look});
  const light = (tint,style) => create({look:{...fallback,tint},style});
  // For admitted companions only. Render from the smoothed physical pose of
  // their owner. No second visitor, movement stream or simulated eye camera.
  function follower(input) {
    const {look,style}=selection(input);
    const rig=create({look,style});
    const scale=look.kind==='figure' ? .39 : .69;
    rig.root.name='Companion';
    rig.root.scale.setScalar(scale);
    rig.root.visible=false;
    return {
      root:rig.root,
      update(seconds, {owner, clear=()=>true, behind=false, visible=true, ...animation}={}) {
        if (!visible || !owner || ![owner.x,owner.z,owner.yaw].every(Number.isFinite)) {
          rig.root.visible=false;
          return;
        }
        const c=Math.cos(owner.yaw), s=Math.sin(owner.yaw);
        const side=behind ? 0 : .54, back=behind ? .76 : .23;
        const x=owner.x+c*side+s*back, z=owner.z-s*side+c*back;
        rig.root.visible=!!clear({x,z});
        if (!rig.root.visible) return;
        rig.root.position.set(x,1.29-scale*(look.kind==='figure' ? .95 : 1.37),z);
        rig.root.rotation.y=owner.yaw+Math.PI;
        rig.update(seconds,animation);
      },
      dispose:rig.dispose,
    };
  }
  return Object.freeze({ create, avatar, light, follower });
}
