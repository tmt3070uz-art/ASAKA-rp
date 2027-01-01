window.NAV=function({LD,S,say}){
const T=THREE,x0=-4000,z0=-4000,x1=4000,z1=4000,near=(x,z)=>LD.nearNode(x,z),pos=k=>[LD.nodes[k].x,LD.nodes[k].z];
let dest=null,route=[],me=[0,0,0],timer=0,open=false;
const arrow=new T.BufferGeometry();arrow.setAttribute('position',new T.Float32BufferAttribute([0,0,1.2,-.8,0,-.4,0,0,0,0,0,1.2,0,0,0,.8,0,-.4],3));
const marks=new T.InstancedMesh(arrow,new T.MeshBasicMaterial({color:0x1e7bff,side:T.DoubleSide,fog:false}),30);marks.count=0;marks.frustumCulled=false;S.add(marks);
const pin=new T.Mesh(new T.CylinderGeometry(1.5,1.5,50,12,1,true),new T.MeshBasicMaterial({color:0x1e7bff,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false}));pin.visible=false;S.add(pin);
function clear(){dest=null;route=[];marks.count=0;pin.visible=false}
function replan(){const r=LD.route(me,dest);if(!r){say('Yo‘l topilmadi');return clear()}route=r;const d=new T.Object3D();let n=0;
 for(let i=0;i+1<r.length&&n<30;i++){const a=r[i],b=r[i+1];for(const t of [.25,.75]){if(n>=30)break;const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;d.position.set(x,LD.H(x,z)+.35,z);d.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);d.updateMatrix();marks.setMatrixAt(n++,d.matrix)}}
 marks.count=n;marks.instanceMatrix.needsUpdate=true}
// katta xarita
const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:4;background:#14181d;display:none';
const cv=document.createElement('canvas');box.append(cv);document.body.append(box);
const btn=(t,css,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='width:auto;height:44px;border-radius:8px;padding:0 16px;bottom:calc(16px + env(safe-area-inset-bottom));'+css;b.onclick=f;box.append(b)};
btn('Yopish','right:16px',()=>{open=false;box.style.display='none'});
btn('Yo‘lni o‘chirish','left:16px;right:auto',()=>{clear();draw()});
let k=1,ox=0,oz=0;
const tri=(g,x,y,h,s)=>{g.save();g.translate(x,y);g.rotate(Math.PI-h);g.beginPath();g.moveTo(0,-s);g.lineTo(s*.7,s*.8);g.lineTo(0,s*.35);g.lineTo(-s*.7,s*.8);g.closePath();g.fillStyle='#d92d20';g.strokeStyle='#fff';g.lineWidth=2;g.fill();g.stroke();g.restore()};
const line=(g,f,w)=>{if(!route.length)return;g.strokeStyle='#1e7bff';g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();route.forEach((p,i)=>g[i?'lineTo':'moveTo'](...f(p)));g.stroke()};
function draw(){const w=innerWidth,h=innerHeight;cv.width=w;cv.height=h;const g=cv.getContext('2d');
 k=Math.min((w-16)/(x1-x0),(h-90)/(z1-z0));ox=(w-(x1-x0)*k)/2;oz=10+(h-90-(z1-z0)*k)/2;
 const f=p=>[ox+(p[0]-x0)*k,oz+(p[1]-z0)*k];
 g.drawImage(LD.map,ox,oz,(x1-x0)*k,(z1-z0)*k);line(g,f,5);
 g.font='bold 13px system-ui';g.textAlign='center';for(const q of LD.places){const [sx,sy]=f([q.x,q.z]),w=g.measureText(q.name).width+8;g.fillStyle='#fff';g.fillRect(sx-w/2,sy-24,w,18);g.fillStyle='#14181d';g.fillText(q.name,sx,sy-11)}
 if(dest){const [a,b]=f(dest);g.fillStyle='#1e7bff';g.beginPath();g.arc(a,b,8,0,7);g.fill()}
 tri(g,...f(me),me[2],11);g.fillStyle='#fff';g.fillText('Shimol ↑  •  Borish joyini bosing',w/2,h-72)}
cv.onclick=e=>{const p=[x0+(e.clientX-ox)/k,z0+(e.clientY-oz)/k],n=near(...p);dest=pos(n);pin.position.set(dest[0],LD.H(...dest)+25,dest[1]);pin.visible=true;replan();draw()};
const small=document.getElementById('map');small.onpointerdown=e=>{e.preventDefault();open=true;box.style.display='block';draw()};
addEventListener('resize',()=>open&&draw());
return{isOpen:()=>open,
 tick(x,z,h,dt){me=[x,z,h];if(!dest)return;if(Math.hypot(x-dest[0],z-dest[1])<8){say('Manzilga yetdingiz');return clear()}timer-=dt;if(timer<0){timer=1;replan()}},
 mini(g){line(g,p=>[110+(p[0]-me[0])/2,110+(p[1]-me[1])/2],6);tri(g,110,110,me[2],14)}}};
