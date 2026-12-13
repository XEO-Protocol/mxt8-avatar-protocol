export function preset(recipe,{summerLiquid,garageGreen,bubble,deepSpace,doorGlow}) {
  const styles = {
    'summer-liquid': summerLiquid, 'garage-green': garageGreen, bubble,
    'deep-space': deepSpace, 'door-glow': doorGlow,
  };
  const n=(x,limit)=>Number.isFinite(x)&&x>=0&&x<=limit;
  if(!recipe || typeof recipe!=='object' || Array.isArray(recipe) ||
    Object.keys(recipe).sort().join(',')!=='effect,format,speed,spill' ||
    recipe.format!=='mxt8-portal-preset/0.1-draft' ||
    typeof recipe.effect !== 'string' || !Object.hasOwn(styles, recipe.effect) ||
    !n(recipe.speed,2)||!n(recipe.spill,1)) throw Error('Unsupported portal preset');
  const {effect,speed,spill}=recipe;
  const factory=styles[effect];
  if(typeof factory!=='function')throw Error('Style unavailable in this host');
  return context=>{
    const base=factory(context);
    return {...base,update(state,dt,motion){
      base.update(state,dt*speed,motion);
      base.spill.intensity*=spill;
    }};
  };
}
