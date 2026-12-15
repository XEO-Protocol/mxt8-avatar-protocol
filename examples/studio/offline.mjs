// Assemble a portable HTML example with no remote imports or bundler.
// The import map is generated from this fixed list of local modules only.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const read = file => readFileSync(new URL(file,import.meta.url),'utf8');
export function buildStudio() {
  const three='../../node_modules/three/';
  const files={
    'three/core':three+'build/three.core.min.js',
    'three':three+'build/three.module.min.js',
    'mxt8-avatar': '../../sdk.mjs',
    'mxt8-avatar/data':'../../avatar.mjs',
    'mxt8-avatar/three':'../../three-avatar.mjs',
    'mxt8-avatar/lights':'../../lights.mjs',
  };
  const imports={};
  for(const [id,file] of Object.entries(files)){
    const source=read(file).replaceAll('./three.core.min.js','three/core')
      .replaceAll('./avatar.mjs','mxt8-avatar/data')
      .replaceAll('./three-avatar.mjs','mxt8-avatar/three')
      .replaceAll('./lights.mjs','mxt8-avatar/lights');
    imports[id]='data:text/javascript;base64,'+Buffer.from(source).toString('base64');
  }
  const modules='<script type="importmap">'+JSON.stringify({imports})+'</script>'+
    '<script type="module">'+read('app.mjs')+'</script>';
  const rights='<!--\n'+read('../../LICENSE')+'\n'+read(three+'LICENSE')+'\n-->';
  return read('index.html').replace('/*STYLES*/',()=>read('style.css'))
    .replace('<!--MODULES-->',()=>rights+modules);
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const output=buildStudio();
  mkdirSync('dist',{recursive:true});
  writeFileSync('dist/Avatar-Studio.html',output);
  console.log('Open dist/Avatar-Studio.html');
}
