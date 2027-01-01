window.GFX=function({R,S,C,cars,LD}){
const T=THREE,rnd=Math.random,d=new T.Object3D(),add=(c,o)=>new T.MeshBasicMaterial(Object.assign({color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false},o));
// mashina chiroqlari va nur konuslari
const cone=new T.CylinderGeometry(.08,.9,7,12,1,true).translate(0,-4.5,0).rotateX(-Math.PI/2);
const beam=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:'varying float a;void main(){a=1.-position.z/7.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float a;void main(){gl_FragColor=vec4(1.,.93,.75,a*a*a*.08);}'});
const glow=[];const head=new T.MeshBasicMaterial({color:0xfff4d0}),tail=new T.MeshBasicMaterial({color:0xff2a1a}),lg=new T.BoxGeometry(.28,.14,.08);
for(const c of cars){const h={nexia:2.22,cobalt:2.21,damas:1.64,matiz:1.73}[c.k];
 const lg_=new T.Group(),cg=new T.Group();c.o.add(lg_,cg);glow.push([c,lg_,cg]);for(const x of [-.55,.55]){for(const [mat,z] of [[head,h],[tail,-h]]){const m=new T.Mesh(lg,mat);m.position.set(x,.68,z*.985);m.scale.setScalar(.6);lg_.add(m)}
  const b=new T.Mesh(cone,beam);b.position.set(x,.7,h);b.rotation.x=.06;cg.add(b)}}
// yomg'ir
const n=1800,rp=new Float32Array(n*6);for(let i=0;i<n;i++){const x=rnd()*50-25,y=rnd()*20,z=rnd()*50-25;rp.set([x,y,z,x+.05,y+.7,z],i*6)}
const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3));
const rain=new T.LineSegments(rg,add(0x8fb0d8,{opacity:.35}));rain.frustumCulled=false;S.add(rain);
// bloom va harakat xiraligi
const comp=new T.EffectComposer(R);comp.addPass(new T.RenderPass(S,C));
const bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.8,.45,.72);comp.addPass(bloom);
const blur=new T.ShaderPass({uniforms:{tDiffuse:{value:null},k:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform float k;varying vec2 v;void main(){vec2 d=(v-vec2(.5,.55));float e=dot(d,d)*k;vec4 c=vec4(0.);for(int i=0;i<8;i++)c+=texture2D(tDiffuse,v-d*e*float(i)/8.);gl_FragColor=c/8.;}'});
comp.addPass(blur);
const size=()=>{comp.setPixelRatio(Math.min(devicePixelRatio,1.25));comp.setSize(innerWidth,innerHeight)};size();addEventListener('resize',size);
// osmon, quyosh, soya
const u={a:{value:new T.Color()},b:{value:new T.Color()}},sky=new T.Mesh(new T.SphereGeometry(3500,24,12),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 a,b;varying vec3 v;void main(){float s=max(0.,dot(v,normalize(vec3(.45,.6,.3))));vec3 c=mix(b,a,pow(max(v.y,0.),.6));c+=vec3(1.,.85,.6)*(pow(s,800.)*2.+pow(s,8.)*.15)*step(.3,a.b);gl_FragColor=vec4(c,1.);}'}));S.add(sky);
let sun,hemi;S.traverse(o=>{if(o.isDirectionalLight)sun=o;if(o.isHemisphereLight)hemi=o});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:350});sun.shadow.bias=-.0005;sun.shadow.normalBias=.5;S.add(sun.target);
let day=false,high=true;
const btn=(top,f)=>{const b=document.createElement('button');b.style.cssText=`left:calc(10px + env(safe-area-inset-left));right:auto;top:calc(${top}px + env(safe-area-inset-top));width:auto;height:34px;border-radius:8px;padding:0 10px`;b.onclick=()=>f(b);document.body.append(b);return b};
btn(128,b=>{high=!high;b.textContent='Sifat: '+(high?'yuqori':'tez');R.setPixelRatio(high?Math.min(devicePixelRatio,1.5):1);R.setSize(innerWidth,innerHeight)}).textContent='Sifat: yuqori';
function time(b){day=!day;b.textContent=day?'Kun':'Tun';u.a.value.set(day?0x3f86e0:0x050a1a);u.b.value.set(day?0xcfe6f5:0x17233f);
 S.background=null;S.fog.color.copy(u.b.value);S.fog.near=day?250:80;S.fog.far=day?1700:700;hemi.intensity=day?.75:.4;hemi.color.set(day?0xdfefff:0x8fa6d8);sun.intensity=day?.75:.2;sun.color.set(day?0xffedc8:0x9db4ff);
 LD.mat.wall.emissiveIntensity=day?0:1.1;rain.visible=!day;bloom.enabled=!day}
time(btn(168,time));
return(dt,pc)=>{const speed=pc?pc.v:0,a=rg.attributes.position.array;
 if(!day){for(let i=0;i<a.length;i+=6){let y=a[i+1]-22*dt;if(y<0)y+=20;a[i+1]=y;a[i+4]=y+.7}rg.attributes.position.needsUpdate=true;rain.position.set(C.position.x,C.position.y-7,C.position.z)}
 sky.position.copy(C.position);sun.castShadow=high&&day;sun.target.position.copy(C.position);sun.position.set(C.position.x+55,C.position.y+75,C.position.z+35);
 for(const [c,l,k] of glow){l.visible=!day&&(c===pc||!!c.ai);k.visible=!day&&c===pc}
 blur.uniforms.k.value=high?Math.max(0,Math.abs(speed)-14)/28*.2:0;if(high&&(!day||blur.uniforms.k.value>0))comp.render();else R.render(S,C)}};
