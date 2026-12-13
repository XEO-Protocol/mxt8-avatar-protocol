import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {preset} from '../designs/portal-preset.mjs';

const recipe = JSON.parse(readFileSync(new URL('../designs/bubble.portal.json',import.meta.url)));

test('Bubble remains an optional local effect with no authority over the passage', () => {
  assert.throws(() => preset(recipe,{}), /unavailable/);
  const state = Object.freeze({ reveal:.62 });
  const aperture = Object.freeze({ profile:'vault',width:1.4 });
  const style = preset(recipe,{ bubble({aperture:received}) {
    assert.equal(received,aperture);
    return { apertureAware:true,spill:{},update(s,dt,motion) {
      assert.equal(s,state);
      assert.equal(dt,.1 * recipe.speed);
      assert.equal(motion,false);
      this.spill.intensity=.5;
    }};
  }});
  const effect = style({aperture});
  assert.equal(effect.apertureAware,true);
  effect.update(state,.1,false);
  assert.equal(effect.spill.intensity,.4);
  for (const extra of [{width:100},{src:'https://example.org'},{speed:-1},{life:120}])
    assert.throws(()=>preset({...recipe,...extra},{}), /Unsupported/);
});

test('Deep space selects only an installed local effect and leaves the return independent', () => {
  const stars = JSON.parse(readFileSync(new URL('../designs/deep-space.portal.json', import.meta.url)));
  const factories = {
    bubble: () => assert.fail('an unrelated recipe must never be selected'),
    deepSpace: ({ view }) => ({
      apertureAware: true, view, spill: {},
      update(state, dt, motion) {
        assert.equal(motion, false);
        assert.equal(dt, .016);
        this.spill.intensity = state.ignition;
      },
    }),
  };
  assert.equal(stars.effect, 'deep-space');
  assert.throws(() => preset(stars, { bubble: factories.bubble }), /unavailable/);
  const view = {};
  const style = preset(stars, factories)({ view });
  assert.equal(style.apertureAware, true);
  assert.equal(style.view, view);
  style.update({ ignition: .55 }, .016, false);
  assert.equal(style.spill.intensity, .55);
  for (const effect of ['constructor', 'toString', '__proto__', ['deep-space'], 'https://example.org/sky.mjs'])
    assert.throws(() => preset({ ...stars, effect }, factories), /Unsupported/);
  for (const extra of [{ url: 'https://example.org' }, { ttl: 600 }, { destination: 'a' }])
    assert.throws(() => preset({ ...stars, ...extra }, factories), /Unsupported/);
});

test('White glow selects a local factory without changing a measured door', () => {
  const glow = JSON.parse(readFileSync(new URL('../designs/door-glow.portal.json', import.meta.url)));
  assert.equal(glow.effect, 'door-glow');
  const opening = Object.freeze({ width: .9, height: 2.1, profile: 'rectangle' });
  assert.throws(() => preset(glow, { deepSpace() {} }), /unavailable/);
  const make = preset(glow, { doorGlow: ({ aperture }) => ({
    aperture, spill: { intensity: 0 }, update() { this.spill.intensity = .4; },
  }) });
  const door = make({ aperture: opening });
  door.update({}, .01, false);
  assert.equal(door.aperture, opening);
  assert.equal(door.spill.intensity, .4);
});
