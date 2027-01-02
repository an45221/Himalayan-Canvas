// The 3D world behind the story. Needs the global THREE (r160).
{
const $=i=>document.getElementById(i),T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t,bell=(x,w)=>Math.exp(-((x/w)**2));
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- land: the trail runs along x, downhill from Tibet (left) to Pokhara (right) ---------- */
const PROFILE=[[0,4500],[45,4500],[70,4200],[85,3950],[115,3950],[133,3700],[184,3700],[222,3050],[250,3000],[285,2500],[316,2500],[368,850],[440,800]];
const STOPS=[22,70,100,150,172,235,300,390];
const B=x=>{let i=1;while(i<PROFILE.length-1&&PROFILE[i][0]<x)i++;const[a,b]=PROFILE[i-1],[c,d]=PROFILE[i];return(mix(b,d,ss((x-a)/(c-a)))-800)/3700*62};
const pz=x=>9*Math.sin(x/45)+3*Math.sin(x/17);
const shelf=x=>5+STOPS.reduce((a,c)=>Math.max(a,16*bell(x-c,17)),0);
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(x-i),v=ss(y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
const ridge=(x,z)=>{let a=0,w=.55,f=1/38;for(let i=0;i<4;i++){a+=w*(1-Math.abs(2*noise(x*f+i*9,z*f+i*5)-1));w*=.5;f*=2.1}return a};
const H=(x,z)=>{const d=z-pz(x),w=shelf(x),b=B(x);
 if(d<0){const e=Math.max(0,-d-w);return b+ss(e/70)*(ridge(x,z)**1.6*78-8)*(1+.7*bell(x-325,60))+ss(e/8)*noise(x/5,z/5)*3}
 const e=Math.max(0,d-w);return b-ss(e/26)*15+ss(e/20)*(noise(x/11,z/11)*6-2)*(1-bell(e-34,9))+ss((e-55)/60)*ridge(x+300,z)*16};

const scene=new T.Scene();scene.fog=new T.Fog(0xffffff,50,300);
const mat=new T.MeshLambertMaterial({vertexColors:true}),flat=(c,o={})=>new T.MeshLambertMaterial({color:c,...o}),glow=(c,o={})=>new T.MeshBasicMaterial({color:c,...o});

{ // terrain, coloured per triangle
 const g=new T.PlaneGeometry(780,500,270,172).rotateX(-Math.PI/2).translate(265,0,80),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i)));
 const n=g.toNonIndexed();n.computeVertexNormals();
 const q=n.attributes.position,nn=n.attributes.normal,col=new Float32Array(q.count*3),c=new T.Color();
 const C=o=>new T.Color(o),snow=C('#f6fafc'),rock=C('#8d7d73'),ochre=C('#d5a05f'),dry=C('#bb8549'),green=C('#7f9a45');
 for(let i=0;i<q.count;i+=3){
  const x=(q.getX(i)+q.getX(i+1)+q.getX(i+2))/3,y=(q.getY(i)+q.getY(i+1)+q.getY(i+2))/3,z=(q.getZ(i)+q.getZ(i+1)+q.getZ(i+2))/3,up=nn.getY(i),d=z-pz(x);
  c.copy(ochre).lerp(dry,noise(x/9,z/9));
  c.lerp(green,ss((24-y)/20)*.85);
  c.lerp(rock,ss((.86-up)/.25)*(d<0?1:.5));
  const line=(d<0?70:999)+noise(x/7,z/7)*10;if(y>line&&up>.35)c.copy(snow);
  c.offsetHSL(0,0,(hash(x,z)-.5)*.045);
  for(let k=0;k<3;k++)c.toArray(col,(i+k)*3)}
 n.setAttribute('color',new T.BufferAttribute(col,3));
 const m=new T.Mesh(n,mat);m.receiveShadow=true;scene.add(m);
}
const ribbon=(x0,x1,mid,w,y,m)=>{const v=[],ix=[];let k=0;for(let x=x0;x<=x1;x+=1,k++){const z=mid(x);v.push(x,y(x,z),z-w,x,y(x,z),z+w);if(k)ix.push(2*k-2,2*k-1,2*k,2*k,2*k-1,2*k+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;scene.add(o);return o};
ribbon(-60,350,pz,1.5,x=>B(x)+.1,flat('#ecd2a2'));
ribbon(-90,520,x=>pz(x)+shelf(x)+34,4.5,(x)=>B(x)-14.3,flat('#57aecb'));
ribbon(345,520,x=>pz(x)+4,3.2,x=>B(x)+.12,flat('#55545a'));
ribbon(345,520,x=>pz(x)+4,.12,x=>B(x)+.17,flat('#f4f1e6'));

/* ---------- small modelling kit: coloured primitives merged into one mesh ---------- */
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),sph=(r,d=1)=>new T.IcosahedronGeometry(r,d),cyl=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n),arc=(r,t,a)=>new T.TorusGeometry(r,t,5,8,a);
const merge=parts=>{const pos=[],col=[],c=new T.Color();for(const[g0,color,p=[0,0,0],r=[0,0,0],s=[1,1,1]]of parts){
  const g=g0.index?g0.toNonIndexed():g0.clone();g.applyMatrix4(new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),V(...s)));
  const a=g.attributes.position;c.set(color);for(let i=0;i<a.count;i++){pos.push(a.getX(i),a.getY(i),a.getZ(i));col.push(c.r,c.g,c.b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g};
const mesh=(g,m=mat)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
const put=(o,x,d,ry=0,y=0)=>{o.position.set(x,B(x)+y+.05,pz(x)+d);o.rotation.y=ry;scene.add(o);return o};

const bag=(w,h,d,fill,x,y,z)=>[[box(w,h,d),fill,[x,y,z]],[box(w*.16,h*1.03,d*1.04),'#a8242c',[x-w*.27,y,z]],[box(w*.16,h*1.03,d*1.04),'#a8242c',[x+w*.27,y,z]]];
const load=(w,h,y,z)=>['#f7f4ec','#e2a91f'].map(f=>merge([...bag(w,h,.34,f,0,y,z),...bag(w,h,.34,f,0,y,-z),[box(w*.8,.1,z*2),'#6e3a2a',[0,y+h*.45,0]]]));
const both=(g,c,p,r=[0,0,0],s)=>[[g,c,p,r,s],[g,c,[p[0],p[1],-p[2]],[-r[0],-r[1],r[2]],s]];
const KIND={
 yak:{body:merge([[sph(1),'#3b2822',[0,1.45,0],[0,0,0],[1.45,.72,.68]],[sph(.75),'#33221c',[.65,1.85,0],[0,0,0],[1,.75,.75]],[box(2.2,.75,1.12),'#251814',[-.05,.95,0]],[sph(.5),'#3b2822',[1.62,1.4,0],[0,0,-.5],[1.15,.8,.8]],[box(.34,.3,.4),'#cdb9a5',[2.03,1.1,0],[0,0,-.5]],...both(arc(.38,.06,2.4),'#eadfca',[1.5,1.95,.42],[0,1.3,.1]),[cyl(.1,.3,1.1),'#54392d',[-1.5,1.05,0],[0,0,-.15]],...both(sph(.05,0),'#fff',[1.95,1.5,.3])]),leg:[.11,.85,'#1b110e',.75,.34],load:load(1.15,.8,1.6,.82)},
 goat:{body:merge([[sph(.5),'#f3ece0',[0,.86,0],[0,0,0],[1.25,.68,.62]],[box(.95,.3,.5),'#cdbda7',[0,.66,0]],[cyl(.13,.2,.55),'#f3ece0',[.62,1.13,0],[0,0,-.55]],[box(.42,.22,.2),'#f3ece0',[.9,1.34,0],[0,0,-.35]],[cyl(.06,0,.22,5),'#cdbda7',[1,1.12,0]],...both(arc(.27,.035,2),'#6b5544',[.58,1.44,.09],[0,0,.35]),...both(box(.06,.05,.22),'#cdbda7',[.72,1.38,.18]),[box(.2,.1,.08),'#cdbda7',[-.66,1.06,0],[0,0,-.7]]]),leg:[.05,.6,'#5a463a',.38,.17],load:load(.62,.42,.93,.4)},
 mule:{body:merge([[sph(.8),'#8a6445',[0,1.6,0],[0,0,0],[1.35,.62,.58]],[cyl(.2,.36,1.1),'#8a6445',[1.12,2.1,0],[0,0,-.6]],[box(.8,.3,.3),'#8a6445',[1.66,2.45,0],[0,0,-.5]],[box(.22,.26,.32),'#d8c2a8',[1.98,2.27,0],[0,0,-.5]],...both(cyl(.02,.09,.5,5),'#6d4c33',[1.36,2.82,.12],[.15,0,.1]),[box(.95,.16,.1),'#33241a',[1,2.28,0],[0,0,.97]],[cyl(.05,.09,.9,5),'#33241a',[-1.12,1.35,0],[0,0,-.2]]]),leg:[.09,1.3,'#5d422e',.72,.28],load:load(1,.72,1.72,.66)}};
{const g=KIND.goat.body.clone(),c=g.attributes.color,d=new T.Color('#4c392f');for(let i=0;i<c.count;i++)if(c.getX(i)>.35)c.setXYZ(i,d.r,d.g,d.b);KIND.goat.dark=g}
const leaderKit=merge([...both(box(.05,.3,.12),'#c92a33',[.7,1.22,.24]),[sph(.09,0),'#e2a91f',[.74,.92,0]]]);
for(const k of Object.values(KIND)){const[r,h,c]=k.leg;k.legG=merge([[cyl(r,r*.8,h,6),c,[0,-h/2,0]]])}
const animal=(kind,{dark,leader,bare,s=1}={})=>{const k=KIND[kind],g=new T.Group(),[,h,,lx,lz]=k.leg;g.add(mesh(dark?k.dark:k.body));
 g.legs=[[lx,lz],[lx,-lz],[-lx,lz],[-lx,-lz]].map(([x,z],i)=>{const l=mesh(k.legG);l.position.set(x,h,z);l.ph=i%3?Math.PI:0;g.add(l);return l});
 if(!bare){g.pk=mesh(k.load[0]);g.add(g.pk)}if(leader)g.add(mesh(leaderKit));g.kind=kind;g.scale.setScalar(s);return g};
const swing=(g,ph,a)=>{for(const l of g.legs)l.rotation.z=Math.sin(ph+l.ph)*a};
const coatG={};
const person=(coat='#7c1f26',{staff,seat,arm=-.9}={})=>{const g=new T.Group(),key=coat+!!staff+!!seat;
 const y=seat?-.45:0;
 g.add(mesh(coatG[key]??=merge([[cyl(.24,.42,1.1),coat,[0,1.05+y,0]],[cyl(.34,.36,.12),'#e2a91f',[0,1+y,0]],[sph(.21),'#b97a52',[0,1.8+y,0]],[cyl(.16,.26,.2),'#33221c',[0,1.99+y,0]],[cyl(.3,.3,.05),'#4b3329',[0,1.9+y,0]],...(staff?[[cyl(.03,.03,2.1,5),'#5b3d28',[.5,1.05,-.35]]]:[])])));
 g.arms=[1,-1].map(s=>{const a=mesh(merge([[cyl(.09,.1,.7,6),coat,[0,-.32,0]],[sph(.09,0),'#b97a52',[0,-.7,0]]]));a.position.set(0,1.5+y,s*.28);a.rotation.z=-arm;g.add(a);return a});
 g.legs=seat?[]:[1,-1].map(s=>{const l=mesh(merge([[cyl(.1,.11,.55,6),'#2b211d',[0,-.27,0]]]));l.position.set(0,.55,s*.14);l.ph=s>0?0:Math.PI;g.add(l);return l});return g};

/* ---------- places ---------- */
const houses=(x,d,n,tone=0)=>{const a=[];for(let i=0;i<n;i++){const w=2.4+rnd()*1.2,h=2+rnd()*2,X=(i-(n-1)/2)*3.3,Z=(i%2)*-3.4+rnd();const c=tone?['#f2e6d0','#d98f5a','#f7f4ec'][i%3]:i%3==1?'#a8242c':'#f7f0e4';
  a.push([box(w,h,2.6),c,[X,h/2,Z]],[box(w+.3,.28,2.9),'#4a3228',[X,h+.1,Z]],[box(.5,.9,.1),'#4a3228',[X-.3,.45,Z+1.32]],[box(.45,.5,.1),'#2b211d',[X+.6,h*.66,Z+1.32]]);if(!tone)a.push([box(w*.9,.25,2.2),'#c99a58',[X,h+.35,Z]])}
 return put(mesh(merge(a)),x,d)};
houses(70,-11,4);houses(140,-13,8);houses(254,-9,4);houses(296,-13,7);houses(398,-14,8,1);houses(376,-16,4,1);

{ // salt lake, crust, blocks and nomad tents
 const L=new T.Group(),crust=mesh(merge([[cyl(8.6,9,.16,18),'#fbfdff',[0,.04,0],[0,0,0],[1.25,1,.72]]])),w=mesh(merge([[cyl(7.2,7.2,.1,18),'#39aecb',[0,.14,0],[0,0,0],[1.25,1,.7]]]));
 const blocks=[];for(let i=0;i<16;i++){const a=rnd()*6.28,r=.3+rnd()*.5;blocks.push([box(r*1.5,r,r),'#fff',[Math.cos(a)*9.9,r/2+.1,Math.sin(a)*5.9],[0,a,0]])}
 L.add(crust,w,mesh(merge(blocks)));put(L,26,11);
 for(const[x,d]of[[10,-9],[20,-12]])put(mesh(merge([[cyl(.15,2.6,2.3,4),'#2c2320',[0,1.15,0],[0,.78,0],[1.25,1,.9]],[box(.7,1.2,.1),'#e2a91f',[0,.6,1.62],[-.5,0,0]]])),x,d);
 const a=person('#7c1f26',{arm:.9}),b=person('#2f6d8c',{arm:1.1});put(a,15.5,8,-.3);put(b,20,4.4,-1.4);
}
// twelve months of barley
for(let i=0;i<12;i++){const f=i<7,a=[];if(f)for(let k=0;k<9;k++){const t=k/9*6.28,r=k?.28:0,q=[Math.cos(t)*r,0,Math.sin(t)*r];a.push([cyl(.04,.05,1.9,4),'#d99f2b',[q[0],.95,q[2]],[q[2]*.5,0,-q[0]*.5]],[sph(.2,0),'#f0bd35',[q[0]*1.9,2.1,q[2]*1.9],[0,t,0],[.7,1.9,.7]])}
 else for(let k=0;k<6;k++)a.push([cyl(.05,.05,.35,4),'#8c6a42',[Math.cos(k)*.35,.17,Math.sin(k)*.35]]);
 a.push([cyl(.95,1,.1,12),f?'#8c5c2e':'#a8242c',[0,.05,0]]);if(!f)a.push([cyl(.8,.8,.12,12),'#c99a68',[0,.06,0]]);
 put(mesh(merge(a)),88.5+i*2.25,8.5)}

// loading yard
const yard=new T.Group(),yardGoats=[];yard.add(mesh(merge([[cyl(.05,.05,17,5),'#6b4a30',[0,.95,0],[0,0,1.5708]],...[-8.5,8.5].map(x=>[cyl(.13,.16,1.5,6),'#3b2822',[x,.75,0]])])));
for(let i=0;i<8;i++){const g=animal('goat',{dark:i%3==1,bare:i>4,s:1.25});g.position.set(-7+i*2,0,i%2?-1.1:1.1);g.rotation.y=i%2?-1.57:1.57;yard.add(g);yardGoats.push(g)}
put(yard,151,9);
const pile=(n,rows)=>{const a=[];for(let r=0;r<rows;r++)for(let i=0;i<n-r;i++)a.push(...bag(1.15,.5,.75,'#efe6d6',(i-(n-r-1)/2)*1.2,.25+r*.52,0));return mesh(merge(a))};
put(pile(4,3),139,7,.5);put(person('#7c1f26',{arm:1.3}),155,7.2,1.57);put(person('#2f6d8c',{arm:1.2}),141.3,9,2.4);put(person('#b5541e',{arm:1.5}),160.4,5.6,.6);

// chorten, flags and family
put(mesh(merge([[box(5,.8,5),'#e9e0d2',[0,.4,0]],[box(3.9,.8,3.9),'#f7f0e4',[0,1.2,0]],[box(3,.6,3),'#a8242c',[0,1.9,0]],[sph(1.5,1),'#fff',[0,3.2,0],[0,0,0],[1,1.05,1]],[cyl(.12,.55,2.4,8),'#e2a91f',[0,5.7,0]],[cyl(.7,.7,.12,10),'#e2a91f',[0,6.9,0]],[sph(.28),'#a8242c',[0,7.2,0]]])),176,7);
const flags=[];{const cols=['#2f78b5','#ffffff','#c92a33','#3f8a4a','#f0c02e'],g=new T.PlaneGeometry(.75,.9).translate(0,-.45,0),ms=cols.map(c=>flat(c,{side:T.DoubleSide}));
 const top=V(176,B(176)+6.8,pz(176)+7);for(const[x,d]of[[165,12],[187,12],[166,0],[186,0]]){const e=V(x,B(x)+3.6,pz(x)+d),m=top.clone().add(e).multiplyScalar(.5);m.y-=1.3;const c=new T.QuadraticBezierCurve3(top,m,e);
  scene.add(new T.Mesh(new T.TubeGeometry(c,14,.03,4),flat('#4a3228')));put(mesh(merge([[cyl(.07,.1,3.6,5),'#5b3d28',[0,1.8,0]]])),x,d);
  for(let i=1;i<11;i++){const f=new T.Mesh(g,ms[i%5]);f.castShadow=true;c.getPoint(i/11,f.position);f.rotation.order='YXZ';f.ry=-Math.atan2(e.z-top.z,e.x-top.x);f.rotation.y=f.ry;f.i=i;scene.add(f);flags.push(f)}}}
const family=[['#7c1f26',170,11,.5],['#2f6d8c',171.8,12.4,.9],['#b5541e',168.4,9.4,.2]].map(([c,x,d,r])=>put(person(c,{arm:1.9}),x,d,r));
const papers=Array.from({length:22},(_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(.34,.26),glow('#ffffff',{side:T.DoubleSide}));m.i=i;m.r=rnd();scene.add(m);return m});

// night camp
put(pile(7,3),229,6.5,.25);put(mesh(merge([[box(4.4,.18,1.7),'#7c1f26',[0,.1,0]],[box(4.5,.2,.25),'#e2a91f',[0,.1,.45]],[box(.6,.3,1.5),'#efe6d6',[-2,.25,0]]])),229,9.3,.25);
const fire=new T.Group(),flames=[['#ff6a22',.62,1.7],['#ffb02e',.42,1.25],['#fff0a8',.22,.8]].map(([c,r,h])=>{const m=new T.Mesh(new T.ConeGeometry(r,h,7).translate(0,h/2,0),glow(c));fire.add(m);return m});
fire.add(mesh(merge(Array.from({length:8},(_,i)=>[sph(.3,0),'#77706b',[Math.cos(i*.785)*.95,.14,Math.sin(i*.785)*.95]]))));put(fire,236,9.5);
const fireLight=new T.PointLight('#ff9440',0,34,1.4);fireLight.position.copy(fire.position).add(V(0,1.8,0));scene.add(fireLight);
const sparks=Array.from({length:14},()=>{const m=new T.Mesh(sph(.06,0),glow('#fff3c9'));m.r=rnd();m.a=rnd()*6.28;scene.add(m);return m});
for(const[c,x,d,r]of[['#a8242c',233.6,9,0],['#2f6d8c',238.5,9.3,3.14],['#b5541e',235.6,6.9,-1.6]])put(person(c,{seat:1,arm:1}),x,d,r);
for(let i=0;i<4;i++)put(animal('goat',{dark:i%2,bare:1,s:1.2}),242+i*1.9,6.5+(i%2)*1.6,1.2+i*.5);

// exchange: each row is one measure, 1 barley -> 2 salt -> 7 grain
const potG=(fill)=>merge([[cyl(.56,.44,.8,10),'#b5653a',[0,.4,0]],[cyl(.6,.6,.1,10),'#8c4727',[0,.76,0]],[cyl(.5,.5,.1,10),fill,[0,.8,0]],[sph(.46,1),fill,[0,.78,0],[0,0,0],[1,.45,1]]]),pg={b:potG('#e2a91f'),s:potG('#ffffff')},pots=[];
const COL=[0,2.3,3.5,5.8,7,8.2,9.4,10.6,11.8,13];
put(mesh(merge([[box(15.6,.1,5.8),'#7c1f26',[0,.05,0]],[box(15.8,.08,.3),'#e2a91f',[0,.05,2.7]],[box(15.8,.08,.3),'#e2a91f',[0,.05,-2.7]]])),300,10);
for(let r=0;r<4;r++)COL.forEach((c,i)=>{const m=mesh(i==1||i==2?pg.s:pg.b);put(m,300,10);m.position.x+=c-6.5;m.position.z+=-1.95+r*1.3;m.base=m.position.y+.1;m.row=r;m.i=i;m.t=0;pots.push(m)});
const traderA=put(person('#7c1f26',{arm:1.35}),296.5,5,-.1),traderB=put(person('#2f6d8c',{arm:1.35}),301.5,5,Math.PI+.1);
const giveS=mesh(pg.s),giveG=mesh(pg.b);giveS.scale.setScalar(.7);giveG.scale.setScalar(.7);scene.add(giveS,giveG);
let N=2;const pick=(n,at=performance.now())=>{N=n;$('pick').innerHTML=[1,2,3,4].map(i=>`<button data-n="${i}" aria-pressed="${i==n}">${i}</button>`).join('');$('sum').innerHTML=`${n} barley → ${2*n} salt → <em>${7*n} grain</em>`;for(const p of pots)p.at=at+p.row*160+p.i*70;};
$('pick').onclick=e=>{const b=e.target.closest('button');if(b){const n=+b.dataset.n;pick(n);$('pick').querySelector(`[data-n="${n}"]`).focus()}};pick(2,0);

// low valley: trees, rice terraces, truck
{const a=[];for(let i=0;i<90;i++){const x=345+rnd()*110,d=rnd()<.6?-8-rnd()*26:14+rnd()*26,s=.8+rnd()*.9,y=H(x,pz(x)+d)-B(390);if(Math.abs(x-397)<15&&d>-22&&d<0||Math.abs(x-376)<9&&d<0&&d>-22)continue;const o=[x-390,y,pz(x)+d-pz(390)];a.push([cyl(.12,.18,1.4*s,5),'#5b3d28',[o[0],o[1]+.7*s,o[2]]],[sph(1.15*s,0),i%3?'#4f7d36':'#6b9640',[o[0],o[1]+2.1*s,o[2]],[0,i,0]])}put(mesh(merge(a)),390,0);
 for(let i=0;i<5;i++)put(mesh(merge([[box(7.4,.16,5),'#6b4a2a',[0,.05,0]],[box(7,.1,4.6),i%2?'#8fbf4a':'#a9cf5b',[0,.14,0]]])),374+i*7.8,13.5)}
const truck=new T.Group();truck.add(mesh(merge([[box(4.6,.3,2.1),'#2b2b30',[0,.75,0]],[box(3.1,1.7,2.2),'#1f7f8c',[-.75,1.75,0]],[box(3.15,.28,2.25),'#f0c02e',[-.75,2.1,0]],[box(3.15,.2,2.25),'#c92a33',[-.75,1.35,0]],[box(1.35,1.9,2.1),'#c92a33',[1.55,1.85,0]],[box(.1,.75,1.7),'#bfe6f2',[2.25,2.2,0]],[box(1.4,.25,2.2),'#f0c02e',[1.55,2.9,0]],...[-.9,.4].flatMap(x=>both(box(1.1,.5,.8),'#ffffff',[x-.4,2.85,.5]))])));
truck.wheels=[-1.5,1.5].flatMap(x=>[1,-1].map(z=>{const w=mesh(merge([[cyl(.48,.48,.35,10),'#1b1b1e',[0,0,0],[1.5708,0,0]],[box(.5,.12,.37),'#cfcfcf']]));w.position.set(x,.48,z);truck.add(w);return w}));scene.add(truck);

// smoke, clouds, stars, moon
const puffs=[[162,6.5],[181,11],[236,9.5]].flatMap(([x,d])=>Array.from({length:7},(_,i)=>{const m=new T.Mesh(sph(.5,1),flat('#ffffff',{transparent:true,opacity:.5,depthWrite:false}));m.o=V(x,B(x)+(x==236?2.2:.8),pz(x)+d);m.i=i/7;scene.add(m);return m}));
for(const[x,d]of[[162,6.5],[181,11]])put(mesh(merge([[sph(.75,0),'#3f6b3c',[0,.45,0],[0,0,0],[1,.7,1]],[sph(.3,0),'#ff8a3a',[.2,.75,0]]])),x,d);
const clouds=Array.from({length:9},(_,i)=>{const m=new T.Mesh(merge([0,1,2,3].map(k=>[sph(4+rnd()*3,1),'#ffffff',[k*6-9,rnd()*2,rnd()*4],[0,0,0],[1.3,.6,1]])),new T.MeshLambertMaterial({vertexColors:true,emissive:'#667788',transparent:true,opacity:.92}));m.position.set(i*62-30,104+rnd()*16-i*3,-55-rnd()*55);scene.add(m);return m});
const stars=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:'#fff',size:2.2,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));{const v=[];for(let i=0;i<700;i++){const a=rnd()*6.28,e=.04+rnd()*1.3;v.push(Math.cos(a)*Math.cos(e)*700,Math.sin(e)*700,Math.sin(a)*Math.cos(e)*700)}stars.geometry.setAttribute('position',new T.Float32BufferAttribute(v,3))}scene.add(stars);

/* ---------- the caravan: animals swap as they pass Lo Mantang and Jomoson ---------- */
const SL=9,GAP=3.7,herd=Array.from({length:SL},(_,i)=>{const g=new T.Group();g.rotation.order='YZX';
 const y=animal('yak'),m=animal('mule',{s:.95}),a=animal('goat',{s:1.15,leader:i==0,dark:i%3==1}),b=animal('goat',{s:1.1,leader:i==0,dark:i%3==2});a.position.set(.8,0,.65);b.position.set(-1,0,-.6);
 g.sets={yak:[y],goat:[a,b],mule:[m]};Object.values(g.sets).flat().forEach(o=>g.add(o));scene.add(g);return g});
const men=[person('#7c1f26',{staff:1,arm:.5}),person('#2f6d8c',{arm:.7})];men.forEach(m=>{m.rotation.order='YZX';scene.add(m)});
const place=(o,x,dir,dz=0)=>{const s=.7,dx=2*s,dy=B(x+s)-B(x-s),dz_=pz(x+s)-pz(x-s);o.position.set(x,B(x)+.1,pz(x)+dz);o.rotation.y=-Math.atan2(dz_,dx)+(dir<0?Math.PI:0);o.rotation.z=Math.atan2(dy,Math.hypot(dx,dz_))*dir};

/* ---------- lights and camera ---------- */
const sun=new T.DirectionalLight('#fff',2.6),hemi=new T.HemisphereLight('#dff2ff','#b98a58',1.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(sun,sun.target,hemi);
const cam=new T.PerspectiveCamera(38,1,.5,1500);
const DAY={top:'#4fb0dc',low:'#cfeaf5',sun:2.7,hemi:1.5,tint:'#fff3dc',night:0},NIGHT={top:'#0c1c30',low:'#27455f',sun:.5,hemi:.5,tint:'#a9c8ff',night:1},DAWN={...DAY,top:'#6cb7dc',low:'#ffe3bd',tint:'#ffd9a3'},DUSK={top:'#3d7fa8',low:'#f7b98a',sun:2.5,hemi:1.15,tint:'#ffbb80',night:0};
// x/d/y look-at point, yaw/pitch/dist around it; s = caravan position, go = how far it may walk while you read
const CH=[
 {x:27,d:3,y:5,yaw:.45,pitch:.2,dist:44,s:44,go:16,sky:DAY},
 {x:222,d:0,y:-12,yaw:.85,pitch:.42,dist:400,s:110,go:16,sky:DAY},
 {x:101,d:7,y:2,yaw:.2,pitch:.3,dist:47,s:92,go:20,sky:DAY},
 {x:149,d:6,y:2.5,yaw:-.2,pitch:.26,dist:40,s:132,go:5,sky:DAWN},
 {x:203,d:0,y:1,yaw:.75,pitch:.2,dist:31,s:200,go:18,sky:DAWN},
 {x:235,d:8,y:2,yaw:-1,pitch:.14,dist:31,s:292,go:0,sky:NIGHT},
 {x:300,d:8,y:1.5,yaw:-.1,pitch:.42,dist:33,s:308,go:6,sky:DAY},
 {x:176,d:6,y:3.5,yaw:-.4,pitch:.15,dist:31,s:192,go:-14,sky:DAY},
 {x:387,d:3,y:3,yaw:.35,pitch:.23,dist:44,s:338,go:0,sky:DAY},
 {x:185,d:0,y:-8,yaw:-.6,pitch:.38,dist:270,s:196,go:12,sky:DUSK}];
const LAB=[['Salt lake',26,11,2.5,[0]],['Nomad tents',15,-10,4,[0]],['Salt lake, 4,500 m',26,8,4,[1,9]],['Lo Mantang, 3,700 m',142,-10,7,[1,9]],['Jomoson, 3,000 m',254,-8,7,[1,9]],['Tukuche, 2,500 m',298,-10,7,[1,9]],['Pokhara, 800 m',396,-10,7,[1,9]],
 ['7 months of food',95,8.5,4.2,[2]],['5 months without',109,8.5,2.6,[2]],['Goats tied to a rope',150,9,3.4,[3]],['Juniper smoke',162,6.5,5,[3]],['Salt bags',139,7,2.9,[3]],['Leader goats',0,0,3.4,[4]],
 ['Wall of salt bags',228,6.5,2.8,[5]],['Fire and butter tea',236,9.5,3.4,[5]],['Goats resting',245,7,3,[5]],['Barley',293.5,10,2.1,[6]],['Salt',296.4,10,2.1,[6]],['Grain',302.9,10,2.1,[6]],['Chörten',176,7,8.4,[7]],['Prayer papers',169,13,5.4,[7]],['Truck with Indian salt',0,0,4.6,[8]],['Rice fields',405,13.5,1.5,[8]]
].map(([t,x,d,y,ch])=>{const e=document.createElement('span');e.textContent=t;$('labels').append(e);return{t,e,ch,p:V(x,B(x)+y,pz(x)+d)}});

/* ---------- scrolling, tour, looking around ---------- */
const secs=[...document.querySelectorAll('section')],cards=secs.map(s=>s.firstElementChild);let anchors=[],W=1,Hh=1,phone=false;
const top=()=>document.scrollingElement.scrollTop;
const measure=()=>{W=innerWidth;Hh=innerHeight;phone=W<=760;const y=top();anchors=cards.map(c=>{const r=c.getBoundingClientRect(),t=r.top+y;return Math.max(0,phone?Math.max(t+r.height+12-Hh,0)-Math.max(0,r.height-Hh*.55):t+r.height/2-Hh/2)});anchors[0]=phone?anchors[0]:0};
const chapter=()=>{const y=top();let i=0;while(i<9&&y>=anchors[i+1])i++;if(i==9)return 9;return i+ss((clamp((y-anchors[i])/(anchors[i+1]-anchors[i]))-.2)/.6)};
let fly=null,tour=false,hold=0;
const goTo=(i,ms=still?1:2600)=>{i=clamp(i,0,9);fly={a:top(),b:i,t:performance.now(),ms}};
const now=()=>{const y=top();let b=0;anchors.forEach((a,i)=>{if(Math.abs(a-y)<Math.abs(anchors[b]-y))b=i});return b};
const setTour=v=>{tour=v;$('play').textContent=v?'Pause':'Play the journey';hold=performance.now()+(v?900:0)};
const step=d=>{const i=clamp((fly?fly.b:now())+d,0,9);goTo(i);hold=performance.now()+2600+read(i)};
const read=i=>Math.max(8000,cards[i].textContent.split(/\s+/).length*260);
$('play').onclick=()=>{if(!tour&&now()==9)goTo(0);setTour(!tour)};$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
for(const e of['wheel','touchmove'])addEventListener(e,()=>{fly=null;if(tour)setTour(false)},{passive:true});
addEventListener('keydown',e=>{if(/^(Arrow(Up|Down)|Page|Home|End| $)/.test(e.key)&&e.target.tagName!='BUTTON'){fly=null;if(tour)setTour(false)}});
let look=0,lookT=0,drag=null;const cv=$('gl');
cv.onpointerdown=e=>{drag=[e.clientX,lookT];cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'};
cv.onpointermove=e=>{if(drag)lookT=clamp(drag[1]-(e.clientX-drag[0])*.005,-1,1)};
cv.onpointerup=cv.onpointercancel=()=>{drag=null;cv.style.cursor=''};

let gl;try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});gl.setClearColor(0,0)}catch(e){const d=document.createElement('p');d.id='fail';d.textContent='This browser could not start 3D graphics, so only the story text is shown.';document.body.append(d)}
let qual=1,avg=1/60,frames=0;
const resize=()=>{measure();if(!gl)return;gl.setPixelRatio(Math.min(devicePixelRatio,phone?1.75:2,Math.max(1,Math.sqrt(2.2e6/(W*Hh))))*qual);gl.setSize(W,Hh,false);cam.aspect=W/Hh;
 if(phone)cam.setViewOffset(W,Hh,0,Hh*.2,W,Hh);else cam.setViewOffset(W,Hh,-Math.min(W*.17,290),0,W,Hh);cam.updateProjectionMatrix()};
if(gl){gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap}
const cardSize=new ResizeObserver(resize);cards.forEach(c=>cardSize.observe(c));addEventListener('resize',resize);resize();

const cA=new T.Color(),cB=new T.Color(),css=(a,b,t)=>'#'+cA.set(a).lerp(cB.set(b),t).getHexString();
let P=chapter(),last=performance.now(),cs=CH[Math.round(P)].s,drift=0,cur=-1,phase=0,amp=0,truckX=350,dirN=1;
const tmp=V(0,0,0);
const frame=t=>{requestAnimationFrame(frame);
 const dt=Math.min(.2,(t-last)/1000);last=t;
 if(fly){const k=clamp((performance.now()-fly.t)/fly.ms);document.scrollingElement.scrollTop=mix(fly.a,anchors[fly.b],ss(k));if(k>=1)fly=null}
 else if(tour&&performance.now()>hold){const i=now();if(i>=9)setTour(false);else{goTo(i+1,3600);hold=performance.now()+3600+read(i+1)}}
 if(!gl)return;
 // on slower machines draw fewer pixels, and as a last step drop shadows
 if(++frames>20&&!document.hidden){avg=mix(avg,dt,.06);if(avg>.024&&qual>.5){qual=qual==1?.8:qual==.8?.65:.5;avg=1/60;frames=0;if(qual==.5)sun.castShadow=false;resize()}}
 P=still?chapter():mix(P,chapter(),1-Math.exp(-dt*6));
 const i=Math.min(8,Math.floor(P)),f=ss(P-i),a=CH[i],b=CH[i+1],near=Math.round(P);
 if(near!=cur){cur=near;drift=0;$('at').textContent=`${near+1} of 10`;$('prev').disabled=near==0;$('next').disabled=near==9;if(near==6)pick(N)}
 const settled=Math.abs(P-near)<.08,m=k=>mix(a[k],b[k],f),sec=still?0:t/1000;

 // caravan
 const c=CH[near],walk=settled&&!still&&Math.abs(drift)<Math.abs(c.go);if(walk)drift+=Math.sign(c.go)*dt*1.15;
 const want=c.s+drift,was=cs;cs=settled?mix(cs,want,Math.abs(want-cs)>6?1:1-Math.exp(-dt*8)):want;
 const v=Math.abs(cs-was);dirN=c.go<0?-1:1;if(v<1)phase+=v*3.1;amp=mix(amp,walk?.42:0,1-Math.exp(-dt*5));
 const back=c.go<0;
 herd.forEach((g,j)=>{const x=cs-dirN*j*GAP,k=x<142?'yak':x<262?'goat':'mule';place(g,x,dirN,j%2?.25:-.25);g.visible=near!=5;
  for(const n in g.sets)for(const o of g.sets[n]){o.visible=n==k;if(n==k){swing(o,phase*(k=='goat'?1.6:1)+j*1.3,amp);o.pk.geometry=KIND[k].load[back?1:0]}}});
 men.forEach((q,j)=>{place(q,cs-dirN*(j?GAP*4.5:SL*GAP),dirN,j?2.3:.2);q.visible=near!=5;q.rotation.z=0;swing(q,phase*1.5+j,amp)});

 // ambience
 flags.forEach(o=>{o.rotation.x=Math.sin(sec*3+o.i*.9)*.45+.15;o.rotation.y=o.ry+Math.sin(sec*2+o.i)*.12});
 papers.forEach(o=>{const k=(sec*.13+o.r)%1;o.visible=!still;o.position.set(169.5+k*16,B(172)+2+k*9+Math.sin(k*9+o.i),pz(172)+11-k*6+Math.sin(o.i*2+k*5)*2);o.rotation.set(sec*2+o.i,sec*1.4+o.i,0)});
 family.forEach((o,j)=>o.arms.forEach(q=>q.rotation.z=2.2+Math.sin(sec*3+j*1.5)*.5));
 puffs.forEach(o=>{const k=(sec*.16+o.i)%1;o.position.set(o.o.x+k*k*3.2,o.o.y+k*6.5,o.o.z-k);o.scale.setScalar(.5+k*2);o.material.opacity=.5*Math.sin(Math.PI*k)});
 clouds.forEach((o,j)=>{o.position.x+=dt*(still?0:.9);if(o.position.x>540)o.position.x=-90});
 flames.forEach((o,j)=>{o.scale.set(1+Math.sin(sec*9+j*2)*.1,1+Math.sin(sec*13+j)*.18,1)});
 sparks.forEach(o=>{const k=(sec*.5+o.r)%1;o.position.copy(fire.position).add(tmp.set(Math.cos(o.a)*k*1.3,1+k*4,Math.sin(o.a)*k*1.3));o.scale.setScalar(1.4-k)});
 yardGoats.forEach((o,j)=>o.rotation.z=Math.sin(sec*1.7+j)*.03);
 if(!still)truckX+=dt*6;if(truckX>428)truckX=362;place(truck,still?388:truckX,1,4);truck.wheels.forEach(w=>w.rotation.z=-truckX*2);
 {const k=ss((sec*.28%1)*2-.3),x0=297.3,x1=300.7,y=B(300)+1.05;giveS.position.set(mix(x0,x1,k),y+Math.sin(k*Math.PI)*.5,pz(299)+5.35);giveG.position.set(mix(x1,x0,k),y+Math.sin(k*Math.PI)*.1,pz(299)+4.6)}
 pots.forEach(o=>{const on=o.row<N,k=still?1:clamp((performance.now()-o.at)/420);o.visible=on&&k>0;o.position.y=o.base+(1-k)**2*3.5;o.scale.setScalar(.3+.7*ss(k))});

 // sky and light
 const A=a.sky,Z=b.sky,sk=k=>mix(A[k],Z[k],f),low=css(A.low,Z.low,f);scene.fog.color.set(low);
 cv.style.background=`linear-gradient(${css(A.top,Z.top,f)},${low} 62%)`;
 sun.color.set(A.tint).lerp(cB.set(Z.tint),f);sun.intensity=sk('sun');hemi.intensity=sk('hemi');const night=sk('night');stars.material.opacity=night;stars.visible=night>.02;
 fireLight.visible=night>.02;fireLight.intensity=night*(125+Math.sin(sec*11)*25+Math.sin(sec*17)*18);clouds.forEach(o=>{o.material.opacity=.92*(1-night);o.visible=night<.98});

 // camera
 look=mix(look,lookT,1-Math.exp(-dt*8));if(!settled&&!drag)lookT*=1-dt*3;
 const asp=W/Hh,fit=asp<1?Math.min(1.75,.95/asp):Math.max(1,1.45/asp),hop=Math.sin(Math.PI*f)*Math.min(70,Math.abs(a.x-b.x)*.22);
 const x=m('x'),yaw=m('yaw')+look+(still?0:Math.sin(sec*.12)*.05),pit=m('pitch')+(f>0&&f<1?Math.sin(Math.PI*f)*.1:0),D=m('dist')*fit+hop;
 const tx=x+(near==4&&settled?0:0),ty=mix(B(a.x)+a.y,B(b.x)+b.y,f),tz=pz(x)+m('d');
 cam.position.set(tx+Math.sin(yaw)*Math.cos(pit)*D,ty+Math.sin(pit)*D,tz+Math.cos(yaw)*Math.cos(pit)*D);
 cam.position.y=Math.max(cam.position.y,H(cam.position.x,cam.position.z)+3);cam.lookAt(tx,ty,tz);
 scene.fog.near=D*1.25+10;scene.fog.far=D*2.1+230;stars.position.copy(cam.position);
 const R=clamp(D*.85,30,240);if(sun.shadow.camera.right!=R){const q=sun.shadow.camera;q.left=q.bottom=-R;q.right=q.top=R;q.near=1;q.far=700;q.updateProjectionMatrix()}
 sun.target.position.set(tx,ty,tz);sun.position.set(tx-130,ty+190,tz+120);
 gl.render(scene,cam);

 // labels: hidden when they would cover the card, the bar or each other
 LAB[12].p.set(cs,B(cs)+3.4,pz(cs));LAB[21].p.set(truck.position.x,truck.position.y+4.4,truck.position.z);
 const used=[cards[near].getBoundingClientRect(),$('bar').getBoundingClientRect()];
 for(const l of LAB){let ok=settled&&l.ch.includes(near);if(ok){tmp.copy(l.p).project(cam);l.w??=l.e.offsetWidth;const X=(tmp.x+1)/2*W,Y=(1-tmp.y)/2*Hh,r={left:X-l.w/2,right:X+l.w/2,top:Y-26,bottom:Y};
   ok=tmp.z<1&&r.left>4&&r.right<W-4&&r.top>4&&!used.some(u=>r.left<u.right+6&&r.right>u.left-6&&r.top<u.bottom+6&&r.bottom>u.top-6);if(ok){used.push(r);l.e.style.transform=`translate(${r.left.toFixed(1)}px,${r.top.toFixed(1)}px)`}}
  l.e.style.visibility=ok?'visible':'hidden'}
};
if(gl){gl.compile(scene,cam);fireLight.visible=false;gl.compile(scene,cam)} // both light setups, so nightfall does not stutter
requestAnimationFrame(frame);
document.fonts?.ready.then(()=>{LAB.forEach(l=>l.w=undefined);measure()});
}
