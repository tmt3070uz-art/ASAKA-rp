window.LAND=function(S){
const T=THREE,HALF=4000,G=8,NG=1001,CH=250;
const hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1,z*2.1)*.3+vn(x*4.3,z*4.3)*.15;
const sm=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
// shahar va qishloqlar
const CITY={x:0,z:1500,h:9,name:'Nurobod'};
const VIL=[[-2200,600,'Chinorli'],[2300,300,'Bog‘ishamol'],[-1500,-1700,'Tog‘oldi'],[1700,-1500,'Yaylov'],[200,-500,'Soybo‘yi']].map(([x,z,name])=>({x,z,name,h:8+fbm(x/600,z/600)*30}));
const inCity=(x,z,m=0)=>Math.abs(x)<620+m&&Math.abs(z-1500)<620+m;
function base(x,z){const d=(Math.max(Math.abs(x),Math.abs(z))+Math.hypot(x,z))/2,isl=1-sm(3400,4000,d);
 const ridge=1-Math.abs(vn(x/900,z/900)*2-1);
 let h=(5+fbm(x/600,z/600)*55+sm(-900,-2800,z)*(ridge*ridge*170+fbm(x/300,z/300)*60))*isl-12*(1-isl);
 for(const t of [CITY,...VIL]){const r=t===CITY?780:230,w=1-sm(r,r+350,Math.hypot(x-t.x,z-t.z));h=h*(1-w)+t.h*w}
 return h}
const Hg=new Float32Array(NG*NG),wet=new Float32Array(NG*NG).fill(999);
for(let j=0;j<NG;j++)for(let i=0;i<NG;i++)Hg[j*NG+i]=base(i*G-HALF,j*G-HALF);
const hAt=(x,z)=>{const fx=Math.max(0,Math.min(NG-1.001,(x+HALF)/G)),fz=Math.max(0,Math.min(NG-1.001,(z+HALF)/G)),i=fx|0,j=fz|0,a=fx-i,b=fz-j,k=j*NG+i;
 return (Hg[k]*(1-a)+Hg[k+1]*a)*(1-b)+(Hg[k+NG]*(1-a)+Hg[k+NG+1]*a)*b};
const around=(x,z,r,f)=>{for(let j=Math.max(0,(z-r+HALF)/G|0);j<=Math.min(NG-1,(z+r+HALF)/G+1|0);j++)for(let i=Math.max(0,(x-r+HALF)/G|0);i<=Math.min(NG-1,(x+r+HALF)/G+1|0);i++)f(j*NG+i,i*G-HALF,j*G-HALF)};
function spline(p,step){const out=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));
 for(let k=0;k<n;k++){const t=k/n;out.push([0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t)))}}
 out.push(p[p.length-1].slice());return out}
// soylar
const rivers=[[[-300,-3000],[-600,-2000],[-100,-1100],[650,-200],[1000,600],[1350,1500],[2100,2600],[2600,3700]],
 [[-2900,-1500],[-2000,-700],[-1500,300],[-1300,1600],[-2100,3000],[-2500,3900]]].map(p=>{let l=1e9;return spline(p,18).map(([x,z])=>{l=Math.max(.3,Math.min(l-.15,hAt(x,z)-3));return[x,z,l]})});
for(const r of rivers)for(const [x,z,l] of r)around(x,z,70,(k,gx,gz)=>{const d=Math.hypot(gx-x,gz-z),t=sm(16,70,d);Hg[k]=Math.min(Hg[k],(l-3)*(1-t)+Hg[k]*t);if(d<wet[k])wet[k]=d});
const wetAt=(x,z)=>wet[Math.round((z+HALF)/G)*NG+Math.round((x+HALF)/G)];
// yo'llar va graf
const roads=[],nodes=[],ids=new Map(),hashS=new Map();
function node(x,y,z){const k=Math.round(x/3)+','+Math.round(z/3);let n=ids.get(k);if(n===undefined){n=nodes.length;ids.set(k,n);nodes.push({x,y,z,n:[]})}return n}
function road(pts,w,type,ys){
 if(!ys){ys=[];let s=0;for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],sp=spline([a,b],20),ya=base(...a),yb=base(...b);
   const raw=sp.map(p=>Math.max(base(...p),wetAt(...p)<45?6:1.5));for(let k=0;k<40;k++)for(let m=1;m<raw.length-1;m++)raw[m]=(raw[m-1]+raw[m]+raw[m+1])/3;
   raw[0]=ya;raw[raw.length-1]=yb;ys.push(...raw.slice(i?1:0))}
  const full=[];for(let i=0;i<pts.length-1;i++)full.push(...spline([pts[i],pts[i+1]],20).slice(i?1:0));pts=full}
 const p=pts.map(([x,z],i)=>({x,z,y:ys[i]}));
 for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],s={a,b,w,type,br:wetAt((a.x+b.x)/2,(a.z+b.z)/2)<20};roads.push(s);
  const u=node(a.x,a.y,a.z),v=node(b.x,b.y,b.z);if(u!==v){nodes[u].n.push(v);nodes[v].n.push(u)}
  for(let i2=Math.floor((Math.min(a.x,b.x)-12)/40);i2<=Math.floor((Math.max(a.x,b.x)+12)/40);i2++)for(let j2=Math.floor((Math.min(a.z,b.z)-12)/40);j2<=Math.floor((Math.max(a.z,b.z)+12)/40);j2++){const k=i2+','+j2;(hashS.get(k)||hashS.set(k,[]).get(k)).push(s)}}}
const grid=(o,xs,zs,w,type,y)=>{const line=(a,b,f)=>{const p=[];for(let i=0;i<a.length-1;i++)for(let k=0;k<(a[i+1]-a[i])/30;k++)p.push(f(a[i]+k*30,b));p.push(f(a[a.length-1],b));road(p,w,type,p.map(()=>y))};
 for(const z of zs)line(xs,z,(v,c)=>[o.x+v,o.z+c]);for(const x of xs)line(zs,x,(v,c)=>[o.x+c,o.z+v])};
const city=[-600,-450,-300,-150,0,150,300,450,600];grid(CITY,city,city,11,'city',CITY.h);
for(const v of VIL)grid(v,[-180,-120,0,120,180],[-120,0,120],8,'vil',v.h);
[[[-600,1500],[-1200,1350],[-1700,900],[-2200,600]],[[600,1500],[1300,1100],[1800,600],[2300,300]],[[0,900],[-50,200],[200,-500]],
 [[-2200,600],[-2300,-500],[-1900,-1200],[-1500,-1700]],[[2300,300],[2400,-700],[1700,-1500]],[[-1500,-1700],[-600,-1500],[200,-500]],[[200,-500],[900,-1200],[1700,-1500]],
 [[-2200,600],[-2700,1900],[-1700,2800],[-300,2600],[0,2100]],[[600,2100],[1500,2500],[2700,1700],[2300,300]],[[-600,-1500],[-900,-2300],[0,-2700],[900,-2300],[900,-1200]]].forEach(p=>road(p,13,'hwy'));
for(const s of roads){if(s.br)continue;const {a,b,w}=s,dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz||1;
 around((a.x+b.x)/2,(a.z+b.z)/2,w/2+38,(k,x,z)=>{const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/L)),d=Math.hypot(x-a.x-dx*t,z-a.z-dz*t),m=sm(w/2+9,w/2+28,d);if(m<1&&wet[k]>14)Hg[k]=(a.y+(b.y-a.y)*t-.25)*(1-m)+Hg[k]*m})}
function seg(x,z,pad=0){let best=null,bd=1e9;for(const s of hashS.get(Math.floor(x/40)+','+Math.floor(z/40))||[]){const {a,b}=s,dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a.x-dx*t,z-a.z-dz*t)-s.w/2;if(d<bd){bd=d;best={d,y:a.y+(b.y-a.y)*t,s}}}return best&&bd<=pad?best:null}
const isRoad=(x,z)=>!!seg(x,z);
const ground=(x,z)=>{const s=seg(x,z,1);return s?Math.max(s.y,hAt(x,z))+.12:hAt(x,z)};
// ranglar
const C=new T.Color(),FIELD=[0xd9b84a,0x7fae3c,0x9a6a3f,0x5c9a35];
function color(x,z,h){const n=vn(x/17,z/17)*.12-.06;
 if(h<1.8)C.set(0xd8c48e);else if(inCity(x,z))C.set(0x8d9094);else if(h>190)C.set(0xeef2f5);else if(h>105||Math.abs(hAt(x+8,z)-h)+Math.abs(hAt(x,z+8)-h)>9)C.set(0x857a6c);
 else if(h<60&&fbm(x/420+9,z/420)>.56){const i=Math.floor(x/70),j=Math.floor(z/110);C.set(FIELD[hash(i,j)*4|0]);if(Math.floor(x/5)%2)C.multiplyScalar(.86)}
 else C.set(fbm(x/250,z/250+4)>.55?0x4c7a2e:0x7ca843);
 return C.offsetHSL(0,0,n)}
function canvas(n,draw){const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'));return c}
function tex(n,draw){const t=new T.CanvasTexture(canvas(n,draw));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const noise=(g,n,k,a)=>{for(let i=0;i<k;i++){g.fillStyle=`rgba(${i%2?'0,0,0':'255,255,255'},${Math.random()*a})`;g.fillRect(Math.random()*n,Math.random()*n,2,2)}};
const asphalt=tex(128,g=>{g.fillStyle='#45474c';g.fillRect(0,0,128,128);noise(g,128,2500,.18);g.fillStyle='#e8e6da';g.fillRect(3,0,3,128);g.fillRect(122,0,3,128);g.fillStyle='#f2c230';g.fillRect(62,0,4,70)});
const win=on=>g=>{g.fillStyle=on?'#000':'#ece8e0';g.fillRect(0,0,128,128);if(!on)noise(g,128,700,.08);for(let i=0;i<4;i++)for(let j=0;j<4;j++){if(on&&hash(i,j+7)<.5)continue;g.fillStyle=on?'#ffc76e':'#35526e';g.fillRect(i*32+6,j*32+6,20,21);if(!on){g.fillStyle='#8fb4d0';g.fillRect(i*32+7,j*32+7,8,9)}}};
const Lm=o=>new T.MeshLambertMaterial(o);
const mat={land:Lm({vertexColors:true}),road:Lm({map:asphalt,side:T.DoubleSide}),wall:Lm({map:tex(128,win(false)),emissive:0xffffff,emissiveMap:tex(128,win(true)),emissiveIntensity:0,vertexColors:true,side:T.DoubleSide}),
 flat:Lm({vertexColors:true,side:T.DoubleSide}),water:new T.MeshPhongMaterial({color:0x2a7fb8,specular:0xbbddff,shininess:90,transparent:true,opacity:.86,side:T.DoubleSide})};
// shakl yig'uvchi
const Bag=()=>({p:[],c:[],u:[]});
function quad(g,v,col,uv){C.set(col);for(const i of [0,1,2,0,2,3]){g.p.push(...v[i]);g.c.push(C.r,C.g,C.b);g.u.push(...(uv?uv[i]:[0,0]))}}
function mesh(g,m,group,cast){if(!g.p.length)return;const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.p,3));b.setAttribute('color',new T.Float32BufferAttribute(g.c,3));b.setAttribute('uv',new T.Float32BufferAttribute(g.u,2));b.computeVertexNormals();const o=new T.Mesh(b,m);o.receiveShadow=true;o.castShadow=!!cast;group.add(o)}
function ground3(x0,z0,size,n,drop){const p=[],c=[],ix=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+i*size/n,z=z0+j*size/n,h=hAt(x,z);p.push(x,h-drop,z);color(x,z,h);c.push(C.r,C.g,C.b)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,a+1,b,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,mat.land);m.receiveShadow=true;return m}
const pc={value:new T.Vector2()},farM=Lm({vertexColors:true});
farM.onBeforeCompile=q=>{q.uniforms.pc=pc;q.vertexShader='varying vec2 vW;\n'+q.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvW=position.xz;');q.fragmentShader='uniform vec2 pc;varying vec2 vW;\n'+q.fragmentShader.replace('void main() {','void main() {\nif(max(abs(vW.x-pc.x),abs(vW.y-pc.y))<600.)discard;')};
const far=ground3(-HALF,-HALF,HALF*2,160,2);far.material=farM;far.receiveShadow=false;S.add(far);
const sea=new T.Mesh(new T.PlaneGeometry(30000,30000).rotateX(-Math.PI/2),mat.water);S.add(sea);
// daraxt va hayvon shakllari
function merge(parts){const p=[],c=[];for(const [g,col,x,y,z] of parts){const q=g.toNonIndexed().translate(x,y,z),a=q.attributes.position.array;C.set(col);for(let i=0;i<a.length;i+=3){p.push(a[i],a[i+1],a[i+2]);C.offsetHSL(0,0,(hash(i,col)-.5)*.012);c.push(C.r,C.g,C.b)}}
 const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('color',new T.Float32BufferAttribute(c,3));b.computeVertexNormals();return b}
const cyl=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n),ico=r=>new T.IcosahedronGeometry(r,0),box=(a,b,c)=>new T.BoxGeometry(a,b,c);
const KIND=[merge([[cyl(.2,.3,2.6,5),0x6b4a2f,0,1.3,0],[ico(2),0x4f9a34,0,3.6,0],[ico(1.4),0x67b03e,.9,4.6,.4]]),
 merge([[cyl(.2,.3,2,5),0x5d4028,0,1,0],[cyl(0,2,3.6,7),0x2f6b3a,0,3.4,0],[cyl(0,1.5,3,7),0x3a7d44,0,5,0]]),
 merge([[cyl(.15,.22,2,5),0x7a6a55,0,1,0],[cyl(.3,1,7,7),0x78a93a,0,5,0]]),
 merge([[cyl(0,.35,.7,3),0x5f9632,0,.3,0],[cyl(0,.25,.5,3),0xf0d94a,.5,.2,.3],[cyl(0,.25,.6,3),0x74aa3c,-.4,.25,-.3]]),
 merge([[box(1,.8,1.7),0xf2efe8,0,.9,0],[box(.5,.5,.6),0x3a302c,0,1.25,1.05],[box(.9,.5,.2),0x3a302c,0,.3,.55],[box(.9,.5,.2),0x3a302c,0,.3,-.55]])];
// bo'laklar
const chunks=new Map();
function build(ci,cj){const x0=ci*CH-HALF,z0=cj*CH-HALF,g=new T.Group(),boxes=[],road_=Bag(),wall=Bag(),flat=Bag(),water=Bag(),inst=[[],[],[],[],[]];
 let seed=ci*977+cj*131+5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 g.add(ground3(x0,z0,CH,31,0));
 const here=(x,z)=>x>=x0&&x<x0+CH&&z>=z0&&z<z0+CH;
 for(const s of roads){const {a,b,w}=s,mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(!here(mx,mz))continue;
  const L=Math.hypot(b.x-a.x,b.z-a.z)||1,dx=(b.x-a.x)/L,dz=(b.z-a.z)/L,q=(p,o,y,e=0)=>[p.x-dz*o+dx*e,p.y+y,p.z+dx*o+dz*e],lift=s.type==='hwy'?.14:.1;
  quad(road_,[q(a,-w/2,lift,-.6),q(a,w/2,lift,-.6),q(b,w/2,lift,.6),q(b,-w/2,lift,.6)],0xffffff,[[0,0],[1,0],[1,L/10],[0,L/10]]);
  if(s.br)for(const o of [-w/2-.2,w/2+.2]){quad(flat,[q(a,o,-1),q(b,o,-1),q(b,o,.15),q(a,o,.15)],0x9a968c);quad(flat,[q(a,o,.8),q(b,o,.8),q(b,o,1.05),q(a,o,1.05)],0xc8462e);
   for(const e of [0,L/2]){quad(flat,[q(a,o,0,e),q(a,o,0,e+.3),q(a,o,.9,e+.3),q(a,o,.9,e)],0xc8462e);quad(flat,[q(a,o*.7,-12,e),q(a,o*.7,-12,e+2),q(a,o*.7,0,e+2),q(a,o*.7,0,e)],0x8a867c)}}
  if(s.type==='vil')for(const o of [-w/2-1.6,w/2+.8])quad(water,[q(a,o,.06),q(a,o+.8,.06),q(b,o+.8,.06),q(b,o,.06)],0xffffff)}
 for(const r of rivers)for(let i=0;i<r.length-1;i++){const [ax,az,al]=r[i],[bx,bz,bl]=r[i+1];if(!here((ax+bx)/2,(az+bz)/2))continue;const L=Math.hypot(bx-ax,bz-az)||1,nx=-(bz-az)/L*17,nz=(bx-ax)/L*17;
  quad(water,[[ax+nx,al,az+nz],[ax-nx,al,az-nz],[bx-nx,bl,bz-nz],[bx+nx,bl,bz+nz]],0xffffff)}
 // uylar va binolar
 function house(x,z,w,d,h,a,col,roof,gable){const c=Math.cos(a),s=Math.sin(a),P=(u,v,y)=>[x+u*c+v*s,y,z-u*s+v*c];
  for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2]){const p=P(u,v,0);if(seg(p[0],p[2],2)||wetAt(p[0],p[2])<24)return}
  for(const b of boxes)if(Math.hypot(b[0]-x,b[1]-z)<b[6]+Math.hypot(w,d)/2-1)return;
  const hs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const p=P(i*w/2,j*d/2,0);return hAt(p[0],p[2])}),lo=Math.min(...hs),y=Math.max(...hs)+.1,top=y+h;if(lo<2||y-lo>5)return;
  boxes.push([x,z,c,s,w/2,d/2,Math.hypot(w,d)/2]);
  const k=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
  k.forEach((p,i)=>{const n=k[(i+1)%4],len=Math.hypot(n[0]-p[0],n[1]-p[1]);quad(wall,[P(...p,lo),P(...n,lo),P(...n,top),P(...p,top)],col,[[0,(lo-y)/12],[len/12,(lo-y)/12],[len/12,h/12],[0,h/12]])});
  if(gable){const o=.5,r=top+2.2;for(const e of [-1,1]){quad(flat,[P(-w/2-o,e*(d/2+o),top),P(w/2+o,e*(d/2+o),top),P(w/2+o,0,r),P(-w/2-o,0,r)],roof);quad(flat,[P(e*w/2,-d/2,top),P(e*w/2,d/2,top),P(e*w/2,0,r),P(e*w/2,0,r)],col)}}
  else{quad(flat,[P(...k[0],top),P(...k[1],top),P(...k[2],top),P(...k[3],top)],roof);const e=[[-w/4,-d/4],[w/4,-d/4],[w/4,d/4],[-w/4,d/4]];
   e.forEach((p,i)=>quad(flat,[P(...p,top),P(...e[(i+1)%4],top),P(...e[(i+1)%4],top+2.5),P(...p,top+2.5)],0x9aa4ad))}}
 const pick=a=>a[rnd()*a.length|0],WALLS=[0xf4e7c9,0xe3a45f,0xc96a52,0xf5f3ee,0x9cc6d6,0xc9d6a5],ROOFS=[0xb8432e,0x3f6f9f,0x4f8a5c,0x8a5a3c,0xc9bfae];
 const lot=(step,f)=>{for(let x=Math.ceil(x0/step)*step;x<x0+CH;x+=step)for(let z=Math.ceil(z0/step)*step;z<z0+CH;z+=step)f(x,z)};
 lot(37.5,(x,z)=>{const u=x+18.75,v=z+18.75;if(!inCity(u,v,-30)||rnd()<.12)return;const core=1-sm(100,550,Math.hypot(u,v-1500));
  house(u,v,16+rnd()*6,16+rnd()*6,9+rnd()*14+core*core*rnd()*95,0,pick([0xbfd8ee,0xf2efe6,0xd9a77c,0x9fb6c8,0xe8d3a8,0x8c9bb5]),0x60666e,false)});
 for(const v of VIL)lot(22,(x,z)=>{if(Math.abs(x-v.x)>215||Math.abs(z-v.z)>165||!seg(x,z,24))return;house(x,z,11+rnd()*5,8+rnd()*3,3.4+(rnd()<.25?3:0),0,pick(WALLS),pick(ROOFS),true)});
 lot(90,(x,z)=>{if(!inCity(x,z,300)&&rnd()<.09&&seg(x+0,z,0)===null&&hAt(x,z)<60)house(x+rnd()*20,z+rnd()*20,9+rnd()*9,7+rnd()*5,4,rnd()*3,pick(WALLS),pick(ROOFS),true)});
 // tabiat
 const free=(x,z)=>!seg(x,z,3)&&wetAt(x,z)>18&&!boxes.some(b=>Math.hypot(b[0]-x,b[1]-z)<b[6]+2);
 const put=(k,x,z,sc)=>{const h=hAt(x,z);if(h>2&&h<170&&free(x,z))inst[k].push([x,h-.1,z,sc,rnd()*6])};
 lot(14,(x,z)=>{const px=x+rnd()*11,pz=z+rnd()*11,f=fbm(px/250,pz/250+4),h=hAt(px,pz);
  if(inCity(px,pz)){if(rnd()<.14)put(0,px,pz,.8)}else if(rnd()<(f>.55?.75:.07)&&fbm(px/420+9,pz/420)<=.56)put(h>55?1:rnd()<.25?2:rnd()<.7?0:1,px,pz,.7+rnd()*.7)});
 for(const s of roads)if(s.type==='vil'&&here(s.a.x,s.a.z))for(const o of [-7,7]){const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,L=Math.hypot(dx,dz)||1;put(2,s.a.x-dz/L*o,s.a.z+dx/L*o,.9)}
 for(let i=0;i<700;i++){const x=x0+rnd()*CH,z=z0+rnd()*CH;if(!inCity(x,z))put(3,x,z,.6+rnd())}
 if(rnd()<.3){const x=x0+40+rnd()*170,z=z0+40+rnd()*170;if(!inCity(x,z,200)&&hAt(x,z)<60)for(let i=0;i<9;i++)put(4,x+rnd()*30,z+rnd()*30,1)}
 mesh(road_,mat.road,g);mesh(wall,mat.wall,g,true);mesh(flat,mat.flat,g,true);mesh(water,mat.water,g);
 const d=new T.Object3D(),ball=new T.Sphere(new T.Vector3(x0+CH/2,hAt(x0+CH/2,z0+CH/2),z0+CH/2),260);
 let grass=null;inst.forEach((list,k)=>{if(!list.length)return;const geo=KIND[k].clone();geo.boundingSphere=ball;const m=new T.InstancedMesh(geo,mat.flat,list.length);m.castShadow=k!==3;
  list.forEach(([x,y,z,sc,a],i)=>{d.position.set(x,y,z);d.scale.setScalar(sc);d.rotation.y=a;d.updateMatrix();m.setMatrixAt(i,d.matrix)});g.add(m);if(k===3)grass=m});
 S.add(g);return{g,boxes,grass,ci,cj}}
function update(px,pz,budget){const ci=Math.floor((px+HALF)/CH),cj=Math.floor((pz+HALF)/CH);pc.value.x=(ci+.5)*CH-HALF;pc.value.y=(cj+.5)*CH-HALF;
 for(const [k,c] of chunks){const d=Math.max(Math.abs(c.ci-ci),Math.abs(c.cj-cj));if(c.grass)c.grass.visible=d<=1;
  if(d>3){S.remove(c.g);c.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});chunks.delete(k)}}
 for(let r=0;r<=3&&budget>0;r++)for(let i=ci-r;i<=ci+r&&budget>0;i++)for(let j=cj-r;j<=cj+r&&budget>0;j++){const k=i+','+j;if(i<0||j<0||i>31||j>31||chunks.has(k))continue;chunks.set(k,build(i,j));budget--}}
function blocked(x,z){if(Math.abs(x)>3950||Math.abs(z)>3950)return true;
 const c=chunks.get(Math.floor((x+HALF)/CH)+','+Math.floor((z+HALF)/CH));
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const o=chunks.get((Math.floor((x+HALF)/CH)+i)+','+(Math.floor((z+HALF)/CH)+j));
  if(o)for(const [bx,bz,co,si,hw,hd] of o.boxes){const u=(x-bx)*co-(z-bz)*si,v=(x-bx)*si+(z-bz)*co;if(Math.abs(u)<hw&&Math.abs(v)<hd)return true}}
 return !isRoad(x,z)&&(hAt(x,z)<.4||wetAt(x,z)<15)}
// navigatsiya
const nearNode=(x,z)=>{let b=0,d=1e18;nodes.forEach((n,i)=>{const q=(n.x-x)**2+(n.z-z)**2;if(q<d){d=q;b=i}});return b};
function route(from,to){const a=nearNode(...to),b=nearNode(...from),dist=new Float64Array(nodes.length).fill(1e18),prev=new Int32Array(nodes.length).fill(-1),q=[a];dist[a]=0;
 for(let h=0;h<q.length;h++){const u=nodes[q[h]];for(const v of u.n){const d=dist[q[h]]+Math.hypot(u.x-nodes[v].x,u.z-nodes[v].z);if(d<dist[v]-.01){dist[v]=d;prev[v]=q[h];q.push(v)}}}
 if(dist[b]>=1e18)return null;const out=[];for(let k=b;k>=0;k=prev[k])out.push([nodes[k].x,nodes[k].z]);return out}
function randomNode(x,z,a,b){for(let i=0;i<3000;i++){const k=Math.random()*nodes.length|0,d=Math.hypot(nodes[k].x-x,nodes[k].z-z);if(d>a&&d<b&&nodes[k].n.length)return k}return nearNode(x+a,z)}
// xarita rasmi (4 m = 1 piksel)
const small=canvas(500,g=>{const im=g.createImageData(500,500);for(let j=0;j<500;j++)for(let i=0;i<500;i++){const x=i*16-HALF,z=j*16-HALF,h=hAt(x,z),k=(j*500+i)*4;if(h<.5||wetAt(x,z)<16)C.set(0x2a7fb8);else color(x,z,h);im.data[k]=C.r*255;im.data[k+1]=C.g*255;im.data[k+2]=C.b*255;im.data[k+3]=255}g.putImageData(im,0,0)});
const map=canvas(2000,g=>{g.drawImage(small,0,0,2000,2000);g.lineCap='round';for(const s of roads){g.strokeStyle=s.type==='hwy'?'#ffd766':'#fff';g.lineWidth=s.w/3;g.beginPath();g.moveTo((s.a.x+HALF)/4,(s.a.z+HALF)/4);g.lineTo((s.b.x+HALF)/4,(s.b.z+HALF)/4);g.stroke()}});
return{H:ground,hAt,isRoad,blocked,update,nodes,nearNode,route,randomNode,map,mat,sea,places:[CITY,...VIL],chunks,roads}};
