export function preset(recipe,{summerLiquid,garageGreen,bubble}) {
  const n=(x,limit)=>Number.isFinite(x)&&x>=0&&x<=limit;
  if(!recipe || typeof recipe!=='object' || Array.isArray(recipe) ||
    Object.keys(recipe).sort().join(',')!=='effect,format,speed,spill' ||
    recipe.format!=='mxt8-portal-preset/0.1-draft' ||
    !['garage-green','summer-liquid','bubble'].includes(recipe.effect) ||
    !n(recipe.speed,2)||!n(recipe.spill,1)) throw Error('Unsupported portal preset');
  const {effect,speed,spill}=recipe;
  const factory=effect==='bubble'?bubble:effect==='garage-green'?garageGreen:summerLiquid;
  if(typeof factory!=='function')throw Error('Style unavailable in this host');
  return context=>{
    const base=factory(context);
    return {...base,update(state,dt,motion){
      base.update(state,dt*speed,motion);
      base.spill.intensity*=spill;
    }};
  };
}
