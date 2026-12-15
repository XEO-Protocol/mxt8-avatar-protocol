import {validate, joints, fallback} from './avatar.mjs';

// Pass the host's Three.js instance. Each joint is a single coloured mesh.
export function createAvatar(T, descriptor = fallback, {toon = false} = {}) {
  let avatar;
  try { avatar = validate(descriptor); } catch { avatar = fallback; }
  const root = new T.Group(), rig = {}, tint = new T.Color(avatar.tint);
  const plain = new T.MeshBasicMaterial({vertexColors:true, toneMapped:false});
  const light = new T.MeshBasicMaterial({color:tint, toneMapped:false});
  const halo = new T.ShaderMaterial({
    uniforms:{tint:{value:tint}},transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=position.xy;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec2 coord;uniform vec3 tint;
      void main(){float d=length(coord);float a=max(0.,1.-d);
        gl_FragColor=vec4(tint*1.5,a*a);
        #include <colorspace_fragment>
      }`
  });
  const orb=avatar.kind==='light';
  if (orb) {
    const shell=new T.Mesh(new T.SphereGeometry(.132,20,14),light);
    shell.position.y=1.37; root.add(shell);
    const aura=new T.Mesh(new T.PlaneGeometry(1.14,1.14),halo);
    aura.position.y=1.37;root.add(aura);
    const ring=new T.Mesh(new T.TorusGeometry(.218,.007,5,42),light);
    ring.position.y=1.37;ring.rotation.x=1.18;root.add(ring);rig.ring=ring;
  } else {
    const make={
      box:()=>new T.BoxGeometry(), sphere:()=>new T.SphereGeometry(.5,14,10),
      cone:()=>new T.ConeGeometry(.5,1,16), cylinder:()=>new T.CylinderGeometry(.5,.5,1,16),
      ring:()=>new T.TorusGeometry(.45,.05,6,28).scale(1,1,10),
      gem:()=>new T.OctahedronGeometry(.5)
    };
    for(const [key,offset] of Object.entries(joints)){
      const xyz=[],rgb=[];
      for(const part of avatar.parts.filter(p=>p.joint===key)){
        const shape=make[part.shape]();
        shape.scale(...part.size).translate(...part.at);
        const {position,normal}=shape.attributes;
        const c=new T.Color(part.colour);
        for(let i=0;i<(shape.index?.count??position.count);i++){
          const j=shape.index?shape.index.getX(i):i;
          const sun=-.45*normal.getX(j)+.8*normal.getY(j)+.4*normal.getZ(j);
          const k=toon ? (sun>.62 ? 1.25 : sun>.12 ? .78 : .28) : .47+.57*Math.max(0,sun);
          const edge=.15*(1-Math.abs(normal.getZ(j)))**5;
          xyz.push(position.getX(j),position.getY(j),position.getZ(j));
          rgb.push(k*c.r+edge*tint.r,k*c.g+edge*tint.g,k*c.b+edge*tint.b);
        }
        shape.dispose();
      }
      if(!xyz.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      const mesh=new T.Mesh(g,plain);mesh.name=key;mesh.position.set(...offset);root.add(mesh);rig[key]=mesh;
    }
  }
  const body=new T.Group();body.add(root);
  function update(seconds,{moving=false,wave=false,motion=true,hand:contact=null}={}){
    const t=motion?seconds:0;
    root.position.y = orb ? .07*Math.sin(2*t)+(wave ? .22 : 0)
      : moving && motion && !contact ? .044*Math.abs(Math.sin(t*7)) : 0;
    if(orb){rig.ring.rotation.y=t*1.3;rig.ring.scale.setScalar(wave?1.55:1);return;}
    if(rig.head)rig.head.rotation.z=.055*Math.sin(t*2);
    for(const [side,sign] of [['left',1],['right',-1]]){
      const foot=rig[side+'Foot'],hand=rig[side+'Hand'];
      const stride=moving?sign*Math.sin(t*7):0;
      if(foot){foot.position.z=.14*stride;foot.position.y=.25+.09*Math.max(0,stride);}
      if(hand){
        // The host matches inside hands only while alongside. Animation
        // must not pull a joined hand away, even during a wave.
        const joined=contact===side+'Hand';
        const hello=!joined&&wave&&side==='right';
        hand.position.y=hello?1.13:.92;
        hand.rotation.x=joined?sign*.10:.5*stride;
        hand.rotation.z=joined?sign*.21:hello?-2.52+Math.sin(t*10)*.38:sign*(.1+.06*Math.sin(t*2));
      }
    }
  }
  function dispose(){
    body.removeFromParent();root.traverse(o=>o.geometry?.dispose());
    for(const material of [light,halo,plain])material.dispose();
  }
  return {root:body,update,dispose};
}
