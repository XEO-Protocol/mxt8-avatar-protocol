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
