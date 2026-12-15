// A 26.4 cm guest light. One shell, one camera-facing glow and optional
// orbital trails. The eyes are painted on the curved surface in local space.
export const faces = Object.freeze(['classic','miso','nova','echo']);

const shell = `
  varying vec3 localNormal, viewNormal, sight;
  uniform vec3 pigment;
  uniform float time, blink, hello, smile, speech;
  uniform vec2 gaze;
  uniform int design;
  uniform bool toon;
  float inside(float sdf) {
    float w=clamp(fwidth(sdf)*.67,.006,.09);
    return 1.-smoothstep(-w,w,sdf);
  }
  float disc(vec2 p, float r) { return inside(length(p)-r); }
  float arc(vec2 p, float radius, float halfWidth, float bend) {
    float x=clamp(p.x,-halfWidth,halfWidth);
    return disc(p-vec2(x,bend*x*x),radius);
  }
  float twinkle(vec2 p, float size) {
    vec2 q=abs(p);
    return inside(pow(sqrt(q.x)+sqrt(q.y),2.)-size);
  }
  vec3 paint(vec3 coat, vec3 n) {
    if (n.z<.15) return coat;
    vec2 p=vec2(atan(n.x,n.z),asin(clamp(n.y,-1.,1.)));
    vec3 ink=vec3(.005,.007,.028);
    vec3 white=vec3(1.);
    float side=p.x<0.?-1.:1.;
    float space=design==0?.414:design==1?.38:design==2?.402:.304;
    vec2 d=p-vec2(side*space,design==3?.012:.055);
    float lid=max(blink,smile);
    float size=design==0?.38:design==1?.252:design==2?.329:.122;
    vec2 moving=gaze*vec2(.068,.045);
    if(design!=0) d-=moving;
    vec2 q=vec2(d.x,(d.y-lid*(.081-1.42*d.x*d.x))/mix(1.,.12,lid));
    vec3 colour=coat;
    vec3 edge=mix(ink,pigment,.036);
    float cheeks=(1.-smoothstep(.03,.22,length((vec2(abs(p.x),p.y)-vec2(.672,-.285))*vec2(1.,2.))));
    if(design==1 || design==2) colour=mix(colour,vec3(1.,.095,.162),cheeks*(.46+.32*hello));
    if (design==0) {
      // Broad, white-rimmed eyes with gently converging pupils.
      vec2 pupil=q-moving+vec2(.04*side,0.);
      colour=mix(colour,edge,disc(q,size));
      vec3 iris=ink+pigment*(.04+.18*smoothstep(.08,.25,-pupil.y));
      iris=mix(iris,white,max(disc(pupil-vec2(-.074,.084),.067),disc(pupil-vec2(.092,.008),.033)));
      vec3 eye=mix(white,iris,disc(pupil,.244));
      colour=mix(colour,eye,disc(q,size-.028)*(1.-lid));
    } else if(design==1 || design==2) {
      bool star=design==2;
      q.y*=star?.91:.758;
      float r=length(q);
      vec3 deep=mix(ink,vec3(.05,.014,.035),star?.22:.39);
      vec3 jewel=mix(deep,.12+.52*pigment,smoothstep(.39,.97,-q.y/size));
      jewel+=.15*pigment*disc(q-vec2(0.,-.17),.09);
      float spot=disc(q-vec2(-.074,.083),star?.057:.066);
      if(star) {
        float a=hello*.35;
        vec2 v=mat2(cos(a),-sin(a),sin(a),cos(a))*(q-vec2(-.032,.03));
        spot=max(twinkle(v*vec2(1.,.86),.19+hello*.055),disc(v,.064));
        spot=max(spot,twinkle(q-vec2(.133,-.105),.068));
      }
      spot=max(spot,disc(q-vec2(.087,star?.144:.024),.027));
      jewel=mix(jewel,white,spot);
      colour=mix(colour,edge,inside(r-size));
      colour=mix(colour,jewel,inside(r-size+.023)*(1.-lid));
    } else {
      // An individually lit pair of rounded light bars, with no backing panel.
      float span=.139*(1.-lid);
      float r=length(q-vec2(0.,clamp(q.y,-span,span)));
      float radius=size+.014*hello;
      colour=mix(colour,edge,.9*inside(r-radius-.031));
      colour=mix(colour,mix(white,pigment,.19),inside(r-radius));
      colour=mix(colour,white,inside(r-radius+.038));
      colour+=vec3(.25,.40,.46)*exp(-10.*max(0.,r-radius));
    }
    vec2 mouth=p+vec2(0.,design==0?.348:design==3?.325:.287);
    if(design==3) {
      colour=mix(colour,edge,disc(vec2(abs(mouth.x)-.093,mouth.y),.027));
      colour=mix(colour,edge,disc(mouth,.034+.057*speech));
    } else {
      float lip=arc(mouth,.022,.092+smile*.045,3.6);
      if(design==1) lip=arc(vec2(abs(mouth.x)-.066,mouth.y),.022,.066,7.);
      float open=disc(mouth/vec2(1.,.68+.7*speech),.083*speech);
      colour=mix(colour,ink,max(lip,open));
    }
    return colour;
  }
  float gleam(vec3 n,vec3 dir,float power) { return pow(max(dot(n,normalize(dir)),0.),power); }
  void main() {
    vec3 n=normalize(viewNormal);
    vec3 v=normalize(sight);
    vec3 p=normalize(localNormal);
    float rim=1.-clamp(dot(n,v),0.,1.);
    vec3 milk=mix(vec3(1.),pigment,.23);
    float key=dot(n,normalize(vec3(-.53,.8,.53)));
    vec3 col;
    if(toon) {
      col=pigment*(.4+.45*step(.05,key))+.38*step(.68,key)*milk;
      col+=milk*smoothstep(.75,.85,gleam(n,vec3(-.42,.65,.71),24.));
    } else {
      // A slowly drifting interference band inside a still glass skin.
      float tide=sin(5.*p.y+1.5*p.x+sin(p.z*6.+time*.38)+time*.36);
      float band=sin(6.*p.x+2.*p.z+tide+sin(8.*p.y-time*.57));
      float silk=smoothstep(.22,.98,band)*(.4+.6*tide*tide);
      col=pigment*(.45+.22*key+.23*silk+.07*tide+.12*hello);
      col+=milk*(.04+.075*silk+.15*pow(max(0.,-n.y),2.));
      col+=milk*(.32*gleam(n,vec3(-.38,.85,.46),12.)+
        .87*gleam(n,vec3(-.47,.65,.52),78.)+1.3*gleam(n,vec3(.61,.45,.64),210.));
      col+=pigment*(.65*pow(rim,1.9)) + milk*(1.1*pow(rim,4.4));
      col+=milk*(.56*pow(max(0.,1.-abs(rim-.53)),23.));
    }
    col=paint(col,p);
    if(toon)col=mix(col,vec3(.014,.012,.044),smoothstep(.59,.65,rim));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`;

function trails(T, uniforms) {
  const geometry=new T.BufferGeometry(), params=[];
  for(let k=0;k<2;k++) for(let i=0;i<164;i++) params.push(i/164,k,0);
  geometry.setAttribute('position',new T.Float32BufferAttribute(params,3));
  geometry.boundingSphere=new T.Sphere(new T.Vector3(),.255);
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`
      uniform float time;
      varying float alpha;
      void main(){
        float which=position.y, tail=position.x;
        float direction=which*2.-1.;
        float angle=time*(1.17+.2*which)-tail*5.9+which*3.85+.4;
        vec3 plane=vec3(cos(angle),.28*sin(angle),.96*sin(angle))*(.206-.013*which);
        float a=direction*.49;
        plane.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*plane.xy;
        vec4 pos=modelViewMatrix*vec4(plane,1.);
        gl_Position=projectionMatrix*pos;
        alpha=.12+.79*pow(1.-tail,2.);
        gl_PointSize=(tail<.013?6.:2.)*clamp(1.1*length(modelViewMatrix[0].xyz)/max(.12,pos.w),.6,2.5);
      }`,
    fragmentShader:`
      varying float alpha;
      uniform vec3 pigment;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(mix(pigment,vec3(1.),.64),alpha*(1.-smoothstep(.18,.5,d)));
        #include <colorspace_fragment>
      }`
  });
  return new T.Points(geometry,material);
}

const curve = x => { const a=Math.min(1,Math.max(x,0)); return a*a*(3-2*a); };
function pulse(t, start, duration, fade) {
  return curve((t-start)/fade)*curve((start+duration-t)/fade);
}

export function createLight(T, tint, style, face, toon) {
  const root=new T.Group(), light=new T.Group();
  const colour = new T.Color(tint);
  const u = {pigment:{value:colour},time:{value:0},blink:{value:0},hello:{value:0},
    gaze:{value:new T.Vector2()},speech:{value:0},smile:{value:0},toon:{value:toon},
    design:{value:Math.max(0,faces.indexOf(face))}};
  const body=new T.Mesh(new T.SphereGeometry(.132,40,28), new T.ShaderMaterial({
    uniforms:u, toneMapped:false, fragmentShader:shell,
    vertexShader:`varying vec3 localNormal, viewNormal, sight;
      void main(){
        localNormal=normal;
        viewNormal=normalMatrix*normal;
        vec4 view=modelViewMatrix*vec4(position,1.);
        sight=-view.xyz;
        gl_Position=projectionMatrix*view;
      }`
  }));
  const glow=new T.Mesh(new T.PlaneGeometry(.92,.92),new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 point;
      void main(){
        point=2.*uv-1.;
        vec4 view=modelViewMatrix*vec4(0.,0.,0.,1.);
        view.xy+=position.xy*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`varying vec2 point;
      uniform vec3 pigment;
      uniform bool toon;
      uniform float hello;
      void main(){
        float d=length(point);
        float gain=pow(max(1.-d,0.),4.)*(1.05+.87*hello);
        gl_FragColor=vec4(pigment,gain*(toon?.13:1.));
        #include <colorspace_fragment>
      }`
  }));
  light.add(body,glow);
  if(style==='orbit') light.add(trails(T,u));
  root.add(light);
  const phase=(colour.getHex()%983)/143;
  let waved;
  function update(seconds,{moving=false,motion=true,wave=false,pitch=0,expression='',speech=0}={}) {
    const t=motion?seconds+phase:0, beat=t%9.4;
    if (!wave) waved=undefined;
    else waved ??= seconds;
    const hello=wave ? (motion ? pulse(seconds-waved,0,1.9,.42) : .74) : 0;
    const tilt=Number.isFinite(pitch) ? Math.max(-1,Math.min(1,pitch)) : 0;
    u.time.value=t;
    u.blink.value=motion ? Math.max(pulse(beat,3.1,.17,.07),pulse(beat,6.85,.17,.07),pulse(beat,7.18,.17,.07)) : 0;
    u.smile.value=expression==='smile'?1:0;
    u.hello.value=hello;
    u.speech.value=motion && Number.isFinite(speech) ? Math.min(1,Math.max(0,speech)) : 0;
    u.gaze.value.set(motion ? pulse(beat,1.15,1,.19)-pulse(beat,5.07,1,.19) : 0,tilt*.6);
    light.position.y=1.37+(motion ? .033*Math.sin(t*1.28)+.105*hello : 0);
    body.rotation.x=-tilt*.32;
    body.scale.setScalar(1+.055*hello+(motion && moving ? .035 : 0));
  }
  update(0);
  return {root,update, dispose() {
    root.removeFromParent();
    for(const mesh of light.children){mesh.geometry.dispose();mesh.material.dispose();}
  }};
}
