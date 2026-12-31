// Cartoon Kahani engine: plain Canvas 2D, no libraries. World units: y=0 is the ground, up is negative, x=0 is the centre.
(function(G){
const INK='#1c1140',PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max;
let c,W,H,NOW=0,BG=0,LOUD=()=>0;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,p)=>a+(b-a)*p;
const seg=(t,a,b)=>clamp((t-a)/(b-a)),ease=p=>p*p*(3-2*p),out=p=>1-(1-p)**3,inn=p=>p*p*p,
 back=p=>1+2.7*(p-1)**3+1.7*(p-1)**2,rnd=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,p)=>{a=hex(a);b=hex(b);return '#'+a.map((v,i)=>Math.round(lerp(v,b[i],p)).toString(16).padStart(2,'0')).join('')};
const dark=(h,p=.28)=>mix(h,'#1a0f3a',p),lite=(h,p=.3)=>mix(h,'#fff6d8',p);
const S=(f)=>{c.save();f();c.restore()};
const lg=(x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const rg=(x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const fill=(f)=>{c.fillStyle=f;c.fill()},ink=(w=7,s=INK)=>{const q=s===INK;c.lineWidth=q?w*(BG?.6:.74):w;if(q&&BG)s='#4b2f5c';c.strokeStyle=s;c.lineJoin=c.lineCap='round';c.stroke()};
const P=(...a)=>{c.beginPath();a.forEach((q,i)=>q.length==2?(i?c.lineTo(...q):c.moveTo(...q)):q.length==4?c.quadraticCurveTo(...q):c.bezierCurveTo(...q))};
const E=(x,y,a,b=a,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU)};
const R=(x,y,w,h,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
// a box gets light on its top edge and shade at its foot, so nothing looks flat
const box=(x,y,w,h,f,r=0,o=6)=>{R(x,y,w,h,r);fill(f);if(w>26&&h>26&&typeof f=='string'){R(x,y,w,h,r);fill(lg(x,y,x+w*.35,y+h,'rgba(255,255,255,.3)','rgba(255,255,255,0)','rgba(50,15,90,.2)'))}if(o){R(x,y,w,h,r);ink(o)}};
// shape with a cel shadow on the side away from the light (light comes from the upper left)
const cel=(path,col,sh,o=7)=>{path();fill(col);S(()=>{path();c.clip();if(sh)sh();c.globalAlpha*=.4;path();c.translate(3,4);path();ink(9,lite(typeof col=='string'?col:'#ffffff',.55))});path();ink(o)};
// solid form: a thin rim of light on the far edge, a soft core shadow, then the lit side
let RIM='#7fe0ff';
const vol=(path,col,b,o={})=>{const d=o.d||14;S(()=>{path();fill(mix(col,o.rim||RIM,.62));path();c.clip();S(()=>{c.translate(-d*.34,-d*.12);path();fill(dark(col,o.sh||.36))});S(()=>{c.translate(-d,-d*.5);path();fill(lg(b[0],b[1],b[2],b[3],lite(col,.24),col,dark(col,.14)))});if(o.in)o.in()});path();ink(o.w||7)};

/* ---------- CHARACTERS ---------- */
const MOOD={ // lid: how closed, tilt: lid angle, brow: [height, angle], pupil size, mouth
 normal:{lid:.12,tilt:0,brow:[0,0],pu:1,m:'smile'},happy:{lid:0,tilt:0,brow:[-8,-.1],pu:1.15,m:'grin'},
 smug:{lid:.46,tilt:.06,brow:[-2,.12],pu:.95,m:'smirk',odd:1},angry:{lid:.3,tilt:.42,brow:[9,.5],pu:.8,m:'frown'},
 rage:{lid:.16,tilt:.5,brow:[12,.6],pu:.45,m:'teeth'},shock:{lid:0,tilt:0,brow:[-22,-.12],pu:.42,m:'scream',big:1.2},
 scared:{lid:0,tilt:-.1,brow:[-14,-.42],pu:.5,m:'wobble',big:1.12},sad:{lid:.28,tilt:-.32,brow:[-4,-.42],pu:1.1,m:'frown'},
 sleepy:{lid:.66,tilt:0,brow:[-2,0],pu:.9,m:'flat'},think:{lid:.2,tilt:0,brow:[-6,.1],pu:.9,m:'flat',odd:1},
 relief:{lid:1,tilt:0,brow:[-10,-.2],pu:1,m:'smile'},dizzy:{spiral:1,lid:0,tilt:0,brow:[-6,-.3],pu:0,m:'wobble'}};
const ik=(x0,y0,x1,y1,l,b)=>{let dx=x1-x0,dy=y1-y0,d=min(Math.hypot(dx,dy)||1,l*1.98),k=d/(Math.hypot(dx,dy)||1);x1=x0+dx*k;y1=y0+dy*k;const h=Math.sqrt(max(0,l*l-d*d/4));return[(x0+x1)/2-(y1-y0)/d*h*b,(y0+y1)/2+(x1-x0)/d*h*b,x1,y1]};
const limb=(x0,y0,x1,y1,l,b,w,col)=>{const[a,d,x,y]=ik(x0,y0,x1,y1,l,b),p=()=>{c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(a,d,x,y)};
 p();ink(w+13);p();ink(w,mix(col,RIM,.5));S(()=>{c.translate(-1.5,-.5);p();ink(w-3,dark(col,.36))});S(()=>{c.translate(-w*.13,-w*.09);p();ink(w*.72,col)});S(()=>{c.translate(-w*.22,-w*.16);p();ink(w*.3,lite(col,.2))});
 const mx=(x0+2*a+x)/4,my=(y0+2*d+y)/4,g=Math.atan2(y-y0,x-x0);S(()=>{c.translate(mx,my);c.rotate(g);P([-7,-w*.34],[2,-w*.1,-3,w*.16]);ink(4.5);P([8,-w*.3],[13,-w*.12,9,0]);ink(4)});
 return[x,y,Math.atan2(y-d,x-a)]};
const cuff=(x,y,a,w,col,h=15)=>S(()=>{c.translate(x,y);c.rotate(a);vol(()=>R(-h*.8,-w/2,h,w,6),col,[0,-w/2,0,w/2],{d:6,w:6});for(const q of[-.24,.02,.28]){P([-h*.55,w*q],[h*.02,w*q]);ink(3,dark(col,.45))}});
const hand=(x,y,a,skin,k)=>S(()=>{c.translate(x,y);c.rotate(a);c.scale(1.12,1.12);const f=(x,y,l,r,h=13)=>S(()=>{c.translate(x,y);c.rotate(r);vol(()=>R(-4,-h/2,l,h,h/2),skin,[0,-h/2,0,h/2],{d:5,w:5.5})});
 if(k=='open'){f(9,-11,29,-.62);f(13,-4,33,-.2);f(13,5,31,.2);f(9,12,25,.6,12)}if(k=='point')f(10,-7,38,0,14);
 vol(()=>E(6,1,18.500,17),skin,[-8,-14,14,16],{d:7,w:6});if(k=='open'){f(2,-13,22,-1.7,12)}else{for(const[y,l]of[[-7,10],[0,12],[7,10]]){P([13,y],[21,y+1]);ink(3.6)}f(0,-8,21,.35,12)}});
const shoe=(x,y,a,col)=>S(()=>{c.translate(x,y);c.rotate(a);c.scale(1.18,1.18);const p=()=>P([-24,6],[-27,-26,-8,-25],[6,-24,12,-17],[24,-10,36,-8],[50,-3,46,9],[-22,9]);vol(p,col,[-20,-26,20,10],{d:8,w:6,in(){P([26,-20],[60,-20],[60,12],[30,12],[24,0,26,-20]);fill('#fff');P([-14,-6],[4,2,20,-6]);ink(6,'#fff')}});for(const i of[0,1,2]){P([3+i*7,-19+i*4],[13+i*7,-15+i*3]);ink(3.6,'#fff')}R(-27,4,76,11,5.500);fill('#fff');ink(5);P([-20,11],[42,11]);ink(2.500,'#b9b2d8')});
function poseOf(n,t,o){const b=sin(t*3)*3;let q={by:b,lean:0,hl:[-62,-96+b],hr:[62,-96+b],fl:[-26,0],fr:[26,0],al:0,ar:0,kl:'',kr:'',bl:1,br:-1,hd:0};
 const cyc=(sp,st,li,ar,ay)=>{const f=t*sp,s=(k)=>[cos(f+k)*st,-max(0,sin(f+k))*li];q.fl=s(0);q.fr=s(PI);q.al=-max(0,sin(f))*.5;q.ar=-max(0,sin(f+PI))*.5;q.hl=[-cos(f)*ar-4,ay-abs(cos(f))*22];q.hr=[cos(f)*ar+4,ay-abs(cos(f))*22];q.by=-abs(sin(f+.6))*st*.17};
 switch(n){case'walk':cyc(o.speed||7,38,24,46,-108);q.lean=.05;break;case'run':cyc(o.speed||15,74,64,72,-138);q.lean=.24;q.bl=q.br=1;break;
 case'sneak':cyc(o.speed||5,46,44,0,0);q.hl=[58,-176];q.hr=[82,-168];q.lean=.14;q.by-=0;q.bl=q.br=1;break;
 case'cheer':q.hl=[-132,-268+sin(t*12)*14];q.hr=[132,-268-sin(t*12)*14];q.by=-abs(sin(t*8))*26;q.fl[1]=q.fr[1]=q.by;q.kl=q.kr='open';q.bl=-1;q.br=1;break;
 case'panic':q.hl=[-122+sin(t*30)*7,-262];q.hr=[122+sin(t*30+1)*7,-262];q.kl=q.kr='open';q.bl=-1;q.br=1;q.hd=sin(t*24)*.05;break;
 case'cross':q.hl=[30,-150+b];q.hr=[-30,-136+b];q.bl=1;q.br=-1;break;case'hips':q.hl=[-44,-122+b];q.hr=[44,-122+b];q.bl=1.0;q.br=-1.0;break;
 case'point':q.hr=[122,-196+b];q.kr='point';break;case'think':q.hr=[30,-214+b];q.br=-1;q.hl=[30,-146+b];q.hd=.07;break;
 case'reach':q.hr=[116,-186+b];q.kr='open';q.lean=.1;break;case'hold':q.hr=[92,-200+b];break;
 case'windup':q.hr=[-132,-262];q.hl=[78,-214];q.kl='point';q.lean=-.2;q.br=1;q.fl=[-52,0];q.fr=[46,0];break;
 case'throw':q.hr=[124,-206];q.hl=[-66,-120];q.lean=.24;q.fl=[-60,0];q.fr=[52,0];q.kr='open';break;
 case'jump':q.fl=[-52,-34];q.fr=[52,-52];q.al=.5;q.ar=-.3;q.hl=[-98,-286];q.hr=[98,-280];q.kl=q.kr='open';q.bl=-1;q.br=1;q.lean=.12;break;
 case'lean':q.lean=-.16;q.hl=[-70,-130];q.hr=[34,-168+b];q.fl=[6,0];q.fr=[54,0];break;
 case'sit':q.by=62;q.fl=[62,0];q.fr=[92,0];q.hl=[34,-96];q.hr=[60,-96];break;
 case'fall':q.lean=-1.2;q.fl=[70,-70];q.fr=[96,-28];q.al=-1;q.ar=-.8;q.hl=[-120,-150];q.hr=[96,-190];q.kl=q.kr='open';break}
 q.hl=[q.hl[0]*1.04,q.hl[1]-54];q.hr=[q.hr[0]*1.04,q.hr[1]-54];if(o.hands){if(o.hands.l)q.hl=o.hands.l;if(o.hands.r)q.hr=o.hands.r}return q}
const HAIR={
 none(){},
 tuft(h){const p=()=>P([-88,-8],[-104,-86,-46,-112],[-64,-130,-30,-124],[-26,-154,16,-128],[44,-156,44,-116],[104,-104,90,-4],[74,-34,58,-46],[30,-34,14,-50],[-10,-30,-26,-50],[-62,-38,-88,-8]);cel(p,h,()=>{P([10,-160],[50,-90,40,-30],[130,-20],[130,-160]);fill(dark(h,.3));P([-66,-74],[-52,-102,-20,-108]);ink(9,lite(h,.38))})},
 neat(h){const p=()=>P([-90,2],[-108,-92,-10,-112],[96,-116,92,0],[78,-40,60,-58],[0,-40,-48,-72],[-70,-50,-90,2]);cel(p,h,()=>{P([20,-160],[60,-80,50,0],[130,0],[130,-160]);fill(dark(h,.3));P([-60,-78],[-40,-98,-8,-100]);ink(9,lite(h,.35))})},
 long(h){HAIR.neat(h)},bun(h){HAIR.neat(h)},
 grey(h){for(const s of[-1,1]){E(s*86,-12,22,34);fill(h);ink(7)}},
 cap(h){const p=()=>P([-94,-24],[-96,-118,4,-116],[98,-112,92,-26],[0,-50,-94,-24]);cel(p,h,()=>{P([20,-160],[70,-80,60,0],[130,0],[130,-160]);fill(dark(h,.3))});R(30,-44,104,20,10);fill(dark(h,.12));ink(7)}};
const hairBack={long(h){const p=()=>P([-92,-30],[-128,90,-96,150],[-40,170,0,140],[50,170,100,146],[126,70,92,-30]);cel(p,h,()=>{c.fillStyle=dark(h,.3);c.fillRect(20,-40,140,240)})},bun(h){E(-20,-124,42,38);fill(h);ink(7);P([-44,-134],[-26,-152,-4,-146]);ink(8,lite(h,.3))}};
function face(m,ch,o,t){const M=MOOD[m]||MOOD.normal,bl=(t*1+(ch.seed||0))%3.4<.12&&!M.spiral&&M.pu>.6?1:0,lk=o.look||[0,0],bg=M.big||1,sk=ch.skin;
 for(const s of[-1,1]){const x=26+s*33,rx=25*bg,ry=30*bg,y=0;
  if((M.lid>=1||bl)&&!M.spiral){P([x-24,2],[x,M.lid>=1?22:12,x+24,2]);ink(8)}else{
  S(()=>{E(x,y,rx,ry);fill(lg(0,y-ry,0,y+ry*.5,'#c9c4ea','#ffffff'));c.clip();
   if(M.spiral){c.beginPath();for(let a=0;a<15;a+=.3)c.lineTo(x+cos(a+t*9)*a*1.7,y+sin(a+t*9)*a*1.7);ink(5)}
   else{const px=x+6+lk[0]*11,py=y+3+lk[1]*12;E(px,py,13.500*M.pu,16.500*M.pu);fill(lg(0,py-16*M.pu,0,py+16*M.pu,ch.eye||'#170d33',ch.eye||'#251450',lite(ch.eye||'#5b35c9',.12)));E(px-4,py-6,5*M.pu,6*M.pu);fill('#fff')}
   const L=max(bl,M.lid*(M.odd&&s<0?1.25:1));if(L>.02){c.translate(x,y-ry);c.rotate(-s*M.tilt);c.fillStyle=mix(sk,'#c9a8dc',.22);c.fillRect(-60,-50,120,50+ry*2*L);c.fillStyle='rgba(40,20,90,.2)';c.fillRect(-60,ry*2*L,120,9);P([-60,ry*2*L],[60,ry*2*L]);ink(10)}});
  E(x,y,rx,ry);ink(6);if(ch.lash)for(const u of[-.2,.2,.62]){const a=-PI/2+s*(.55+u*.6);P([x+cos(a)*rx,y+sin(a)*ry],[x+cos(a)*(rx+12),y+sin(a)*(ry+11)]);ink(6)}}
  S(()=>{c.translate(x,-42*bg+M.brow[0]+(M.odd&&s>0?-9:0));c.rotate(-s*M.brow[1]);P([-22,s<0?2:0],[0,-9,22,s<0?0:2]);ink(ch.style=='ball'?11:12,ch.brow||(ch.style=='ball'?INK:dark(ch.hair||'#2a1a1a',.2)))})}
 if(ch.glasses)for(const s of[-1,1]){E(26+s*33,2,34,35);ink(6,ch.glasses)}
 if(ch.style!='ball'){P([28,12],[42,22,27,28]);ink(5,dark(sk,.55))}
 for(const[x,r]of[[-26,20],[82,16]]){E(x,34,r,12);fill(rg(x,34,r,'rgba(255,60,110,.5)','rgba(255,60,110,0)'));for(const d of[-6,1,8]){P([x+d+3,29],[x+d-2,38]);ink(3.200,'rgba(240,50,100,.7)')}}
 const v=o.talk?clamp(LOUD(NOW)*1.5):0,mx=30,my=52;let k=M.m;if(o.talk&&!/teeth|scream|wobble/.test(k))k='talk';
 const mouth=(p,tongue)=>{p();fill(lg(0,my-20,0,my+34,'#3d0a24','#8a1836'));S(()=>{p();c.clip();if(tongue){E(mx,my+26,22,14);fill('#ff6b81')}c.fillStyle='#fff';c.fillRect(mx-40,my-24,80,13)});p();ink(6)};
 if(k=='smile'){P([mx-20,my-3],[mx,my+14,mx+20,my-3]);ink(7)}if(k=='flat'){P([mx-15,my+2],[mx+15,my]);ink(7)}if(k=='smirk'){P([mx-20,my+3],[mx+6,my+12,mx+24,my-9]);ink(7)}
 if(k=='frown'){P([mx-19,my+9],[mx,my-8,mx+19,my+9]);ink(7)}if(k=='wobble'){P([mx-24,my+5],[mx-16,my-9,mx-8,my+4],[mx,my+13,mx+8,my+3],[mx+16,my-8,mx+24,my+5]);ink(7)}
 if(k=='grin')mouth(()=>P([mx-28,my-9],[mx,my-3,mx+28,my-9],[mx+22,my+27,mx,my+27],[mx-22,my+27,mx-28,my-9]),1);
 if(k=='scream')mouth(()=>E(mx,my+10,20,26),1);if(k=='talk')mouth(()=>E(mx,my+3,18-v*3,4+v*18),1);
 if(k=='teeth'){R(mx-27,my-9,54,25,10);fill('#fff');ink(6);P([mx-27,my+3],[mx+27,my+3]);ink(4);for(const d of[-13,0,13]){P([mx+d,my-9],[mx+d,my+16]);ink(4)}}
 if(ch.beard){const p=()=>P([mx-52,my-20],[mx-20,my-6,mx,my-20],[mx+24,my-6,mx+50,my-20],[mx+52,my+42,mx,my+50],[mx-58,my+46,mx-52,my-20]);S(()=>{c.globalAlpha=1;P([mx-34,my-14],[mx-14,my-28,mx,my-16],[mx+14,my-28,mx+34,my-14],[mx,my-2,mx-34,my-14]);fill(ch.beard);ink(6)})}}
const STOCK={
 Hero:{skin:'#ffffff',hair:'#ffd34d',style:'ball',top:'#7a3dff',pants:'#272b58',shoes:'#ff4f6b',wear:'hoodie',seed:1},
 Dost:{skin:'#ffffff',hair:'#ff8fb0',style:'ball',top:'#12a08a',pants:'#3b2a5c',shoes:'#ffd34d',wear:'hoodie',size:.95,seed:7},
 Ammi:{skin:'#ffd0a6',hair:'#3a1f2b',style:'neat',top:'#12a08a',trim:'#ffd34d',print:'#7fe3cf',pants:'#f6f1e4',shoes:'#c9713d',wear:'kameez',scarf:'#ff9f2e',size:1.06,lash:1,bangles:1,seed:2},
 Abbu:{skin:'#f0b88a',hair:'#2a1a1a',style:'neat',top:'#e9edf8',trim:'#9fb0d8',pants:'#e9edf8',shoes:'#7a4a2c',wear:'kurta',beard:'#2a1a1a',size:1.12,seed:3},
 Dadi:{skin:'#ffd9b8',hair:'#e9e6f2',style:'bun',top:'#c7488f',trim:'#ffd34d',print:'#ffb3da',pants:'#f6f1e4',shoes:'#8b5433',wear:'kameez',scarf:'#f4f0ff',glasses:'#4a3a6b',size:.98,lash:1,bangles:1,seed:4},
 Teacher:{skin:'#e8ac7c',hair:'#33222b',style:'neat',top:'#3f5bd6',tie:'#ff4f6b',pants:'#2b3157',shoes:'#3a2430',wear:'suit',glasses:'#2b2140',size:1.12,seed:5},
 Behan:{skin:'#ffd0a6',hair:'#4a2636',style:'long',top:'#ff6fa5',trim:'#ffe14d',pants:'#5b3fd6',shoes:'#ffffff',wear:'dress',size:.88,lash:1,seed:6},
 Dukandar:{skin:'#dc9c6c',hair:'#ffb14a',style:'cap',top:'#ff8a3d',pants:'#4b3a68',shoes:'#5c3524',wear:'shirt',apron:'#fff2d6',beard:'#33222b',size:1.1,seed:8}};
let SCN=null,TIMES=null;
// second in the current scene at which a word of the voice-over is spoken
const said=(w,n=1)=>{const k=x=>String(x).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,''),q=String(w).split(/\s+/).map(k).filter(Boolean),l=SCN&&SCN.lines!=null?[].concat(SCN.lines):null;if(!TIMES||!l)throw Error("A.said('"+w+"') needs a voice: run the voice command, give the scene lines:[a,b] and pass --voice");
 const W=[];for(let i=l[0];i<=l[l.length-1];i++)W.push(...TIMES[i].words);for(let i=0;i<W.length;i++)if(q.every((z,j)=>W[i+j]&&k(W[i+j].w).includes(z))&&!--n)return max(0,W[i].t-SCN.start);throw Error("the word '"+w+"' is not in lines "+l.join('-')+': '+W.map(x=>x.w).join(' '))};
let OVER=0,CAST={},REC=null,PREV=null,CNT={},LOG=null;
// where something lands on the finished picture, 0..1; used by `film.js check`
const spot=(x,y)=>{const m=c.getTransform();return[(m.a*x+m.c*y+m.e)/W,(m.b*x+m.d*y+m.f)/H,Math.hypot(m.a,m.b)]};
const NUM=['by','lean','al','ar','bl','br','hd'],VEC=['hl','hr','fl','fr'];
// a pose never snaps: the last 4 frames are blended, with a small stretch while it changes
function smooth(key,pose,q){if(!PREV)return 0;let w=1/(PREV.length+1),n=0,z={};for(const k of NUM)z[k]=0;for(const k of VEC)z[k]=[0,0];
 for(const f of[...PREV,null]){const g=f&&f[key]&&f[key].pose!==pose?f[key].q:q;if(g!==q)n++;for(const k of NUM)z[k]+=g[k]*w;for(const k of VEC){z[k][0]+=g[k][0]*w;z[k][1]+=g[k][1]*w}}
 if(n)Object.assign(q,z);return n*w}
function char(name,o={}){const ch={skin:'#ffffff',hair:'#2b1a2e',style:'ball',top:'#6b45f0',pants:'#262a55',shoes:'#ff5a5f',wear:'hoodie',...(CAST[name]||STOCK[name]||{})},t=o.t??NOW,q=poseOf(o.pose||'stand',t,o),key=name+(CNT[name]=(CNT[name]||0)+1),HS=o.headS||1,s=(o.s||1)*(ch.size||1),ball=ch.style=='ball',HY=-128,SY=-236,hd=ball?-346:-338;
 if(REC){REC[key]={pose:o.pose||'stand',q};return}const chg=smooth(key,o.pose||'stand',q),stretch=sin(chg*PI)*.045;
 S(()=>{c.translate(o.x||0,o.y||0);if(!o.noShadow)S(()=>{c.translate(16*s,(o.ground||0)+8);c.scale(1,.2);E(0,0,118*s);fill(rg(0,0,118*s,'rgba(25,8,60,.55)','rgba(25,8,60,.34)','rgba(25,8,60,0)'))});
 c.scale(s*(o.flip?-1:1),s);if(o.squash)c.scale(1+o.squash,1-o.squash);if(stretch)c.scale(1-stretch,1+stretch);if(o.rot){c.translate(0,-210);c.rotate(o.rot);c.translate(0,210)}
 const hip=[0,HY+q.by],bodyT=f=>S(()=>{c.translate(hip[0],hip[1]);c.rotate(q.lean);c.translate(-hip[0],-hip[1]);f()}),wear=ch.wear,rob=wear=='kameez'||wear=='kurta'||wear=='dress',hood=wear=='hoodie';
 const sleeve=ch.sleeve||ch.top,sw=hood?35:30,arm=(sd,h,b,k)=>{const[x,y,a]=limb(sd*34,SY+q.by,h[0],h[1],68,b,sw,sleeve);const X=x+cos(a)*9,Y=y+sin(a)*9;hand(x+cos(a)*17,y+sin(a)*17,a,ch.skin,k);cuff(X,Y,a,sw+3,hood?dark(sleeve,.12):ch.trim||sleeve);if(ch.bangles)for(const i of[0,1]){S(()=>{c.translate(x-cos(a)*(8+i*8),y-sin(a)*(8+i*8));c.rotate(a);R(-3,-sw/2-3,6,sw+6,3);fill(i?'#ff4f7b':'#ffd34d');ink(3.500)})}return[x+cos(a)*14,y+sin(a)*14]};
 const gold=ch.trim||'#ffd34d';let hr;
 bodyT(()=>{if(hairBack[ch.style])S(()=>{c.translate(0,hd+q.by+74);if(HS!=1)c.scale(HS,HS);c.translate(0,-74);hairBack[ch.style](ch.hair)});
  if(ch.scarf)S(()=>{c.translate(0,q.by);const w=sin(t*3)*7,p=()=>P([-78,-360],[-128,-250,-104+w,-96],[-60,-74,-10+w,-92],[60,-80,92,-120],[112,-250,82,-360]);vol(p,dark(ch.scarf,.1),[-100,-300,60,-90],{d:18,in(){P([-108+w,-104],[-50,-80,96,-128]);ink(11,gold);for(const x of[-70,-30,40]){P([x,-330],[x-16,-220,x-8+w,-112]);ink(5,dark(ch.scarf,.42))}}})});arm(-1,q.hl,q.bl,q.kl)});
 const leg=(sd,f,a)=>{limb(sd*19,hip[1],f[0],f[1]-26,64,-1,39,ch.pants);const an=[f[0],f[1]-23];shoe(f[0],f[1]-11,a,ch.shoes);cuff(an[0]+1,an[1]-5,PI/2,37,dark(ch.pants,.1),14)};leg(-1,q.fl,q.al);leg(1,q.fr,q.ar);
 bodyT(()=>S(()=>{c.translate(0,q.by);
  const len=rob?-50:-112,wd=rob?70:55,p=()=>P([-40,-262],[-66,-190,-wd,len],[0,len+15,wd,len],[66,-190,40,-262],[0,-280,-40,-262]);
  vol(p,ch.top,[-50,-260,40,len],{d:17,sh:.34,in(){
   P([-34,-150],[-14,-138,-6,-122]);ink(4.500,dark(ch.top,.4));P([40,-190],[22,-176,20,-160]);ink(4.500,dark(ch.top,.4));
   if(hood){P([-34,-120],[-30,-162,-20,-164],[2,-168,24,-164],[34,-160,38,-120]);fill(dark(ch.top,.14));ink(5,dark(ch.top,.55))}
   if(wear=='suit'){P([-20,-282],[0,-170],[20,-282]);fill('#fff');P([-6,-262],[6,-262],[9,-196],[0,-180],[-9,-196]);fill(ch.tie||'#e23b4e');P([0,-170],[0,len]);ink(5,dark(ch.top,.5))}
   if(rob){P([-90,len-8],[0,len+8,90,len-8]);ink(17,gold);P([-90,len-24],[0,len-8,90,len-24]);ink(3.500,gold);P([-15,-272],[0,-168],[15,-272]);ink(8,gold);for(let i=0;i<4;i++){E(0,-196+i*0-i*18,3.600);fill('#fff')}for(const x of[-34,34]){P([x,-150],[x*1.25,-100,x*1.35,len]);ink(5,dark(ch.top,.4))}}
   if(ch.print)for(let i=0;i<20;i++){const x=-56+(i%5)*27+(i/5|0)%2*13,y=-226+(i/5|0)*42;if(abs(x)<14)continue;S(()=>{c.translate(x,y);for(let k=0;k<5;k++){c.rotate(TAU/5);E(0,-5,2.800,4.200);fill(ch.print)}E(0,0,2.400);fill(gold)})}}});
  if(hood)vol(()=>R(-wd-1,len-6,wd*2+2,17,8),dark(ch.top,.1),[0,len,0,len+16],{d:6,w:6});
  if(ch.apron){P([-34,-226],[34,-226],[50,-92],[0,-78,-50,-92]);fill(ch.apron);ink(6)}
  if(hood){vol(()=>P([-76,-274],[-70,-318,0,-316],[72,-318,78,-274],[60,-230,0,-226],[-60,-230,-76,-274]),ch.top,[-60,-310,50,-230],{d:12,in(){P([-52,-262],[0,-236,56,-262],[56,-300],[-52,-300]);fill(dark(ch.top,.5))}})}
  if(ch.scarf)vol(()=>P([-66,-276],[-20,-232,62,-250],[72,-262,70,-284],[0,-250,-60,-300]),ch.scarf,[-60,-290,40,-230],{d:9})}));
 bodyT(()=>S(()=>{c.translate(0,hd+q.by);c.translate(0,74);c.rotate(q.hd+(o.head||0)-q.lean*.5);if(HS!=1)c.scale(HS,HS);c.translate(0,-74);if(LOG){const h=spot(0,0),k=h[2]*92;LOG.push({k:'char',name,x:h[0],y:h[1],rx:k/W,ry:k/H,pose:o.pose||'stand',mood:o.mood||'normal'})}
  if(ball){const lean=sin(t*4+(ch.seed||0))*5;if(ch.hair!='none'){P([-4,-84],[-22+lean,-122,-2+lean,-132]);ink(15);P([2,-84],[8+lean,-116,30+lean,-116]);ink(13);P([-4,-84],[-22+lean,-122,-2+lean,-132]);ink(5,ch.hair);P([2,-84],[8+lean,-116,30+lean,-116]);ink(4,ch.hair)}
   vol(()=>E(0,0,92,89),ch.skin,[-60,-80,50,80],{d:13,sh:.2,rim:RIM,in(){E(0,0,96);fill(rg(-22,-26,122,'#ffffff','rgba(255,255,255,.75)','rgba(214,196,246,.85)'));S(()=>{c.rotate(-.75);E(0,-70,34,8);fill('rgba(255,255,255,.95)')});P([84,-34],[96,8,70,56]);ink(6,RIM)}});
   S(()=>{c.scale(1.04,1.04);c.translate(-4,-2);face(o.mood||'normal',{...ch,hair:INK},o,t)})}
  else{E(-86,14,16,20);fill(dark(ch.skin,.12));ink(7);
   const hp=()=>P([-86,-8],[-88,-94,0,-96],[90,-94,88,-6],[88,48,52,78],[22,100,-8,96],[-50,90,-72,56],[-86,30,-86,-8]);vol(hp,ch.skin,[-60,-80,50,90],{d:12,sh:.24});
   if(ch.lash){P([12,80],[30,86,48,78]);ink(4,dark(ch.skin,.3))}face(o.mood||'normal',ch,o,t);(HAIR[ch.style]||HAIR.tuft)(ch.hair);
   if(ch.scarf){const p=()=>P([-90,96],[-134,-50,-62,-116],[0,-150,72,-112],[126,-70,108,44],[98,0,82,-40],[64,-86,8,-92],[-56,-88,-70,-20],[-80,40,-58,92],[-74,104,-90,96]);vol(p,ch.scarf,[-90,-110,70,60],{d:13,in(){P([112,44],[100,-6,82,-42],[64,-88,8,-93],[-58,-88,-72,-20],[-82,40,-60,92]);ink(17,gold);P([-96,40],[-112,-30,-70,-92]);ink(5,dark(ch.scarf,.36));P([-60,-104],[0,-134,60,-104]);ink(7,lite(ch.scarf,.45))}})}
   if(ch.lash){P([-70,38],[-70,50]);ink(4,gold);E(-70,58,9,10);fill(gold);ink(4)}}
  if(o.sweat)for(let i=0;i<3;i++){const u=(t*1.8+i/3)%1;S(()=>{c.globalAlpha=1-u;c.translate(-78-u*46-i*8,-60-u*30+u*u*60);P([0,-16],[16,9,0,11],[-16,9,0,-16]);fill(lg(-6,-10,8,10,'#e9fbff','#4fc3ff'));ink(5)})}
  if(o.vein)S(()=>{c.translate(ball?-50:-40,-58);c.scale(1+sin(t*14)*.12,1+sin(t*14)*.12);for(let i=0;i<4;i++){c.rotate(PI/2);P([6,18],[6,6,18,6]);ink(9,'#ff1f4a')}});
  if(o.bump)S(()=>{vol(()=>E(34,-104,27,25*o.bump),'#ff7d8e',[20,-130,40,-90],{d:8});E(25,-114,7,6);fill('#fff')})}));
 bodyT(()=>{hr=arm(1,q.hr,q.br,q.kr);if(o.item)S(()=>{c.translate(hr[0],hr[1]);prop(o.item,{...(o.itemAt||{}),noShadow:1})})})})}

/* ---------- PROPS ---------- */
const PROP={
 chappal(o){const p=()=>P([0,-92],[44,-90,40,-30],[36,10,38,48],[38,92,0,92],[-34,92,-32,48],[-30,8,-38,-30],[-40,-92,0,-92]);S(()=>{c.translate(11,11);p();fill('#6a2f1a');ink(7)});vol(p,o.color||'#dc8f50',[-30,-90,30,90],{d:9,sh:.25,in(){P([-16,-80],[-40,-20,-16,86]);ink(9,'#f4b87c');for(let i=0;i<4;i++){P([-14,52+i*9],[14,52+i*9]);ink(4,'#a35b2c')}}});
  for(const s of[-1,1]){const g=()=>P([0,-46],[s*30,-26,s*36,10]);g();ink(26);g();ink(16,'#c71f55');S(()=>{c.translate(-2,-2);g();ink(10,'#ff4f80')});S(()=>{c.translate(-3,-4);g();ink(3,'#ffc2d4')})}E(0,-46,9);fill('#ffd34d');ink(5)},
 phone(o){box(-30,-58,60,116,'#231d33',12,7);box(-23,-46,46,88,o.color||'#58c7ff',5,0)},
 box(o){const w=o.w||150,h=o.h||120;box(-w/2,-h,w,h,o.color||'#d79a5b',6,8);c.fillStyle='#b87a3e';c.fillRect(-w/2+4,-h+4,w-8,18);if(o.label)word(o.label,0,-h/2+12,{size:o.size||36,color:'#ffe14d'})},
 jar(){box(-34,-84,68,84,'#bfe9ffcc',16,7);for(let i=0;i<7;i++){E(-17+(i%3)*17,-14-(i/3|0)*19,11);fill('#d99148');ink(4)}box(-30,-102,60,20,'#ff5a5f',7,7)},
 biscuit(){E(0,0,19);fill('#e2a05a');ink(6);for(const[x,y]of[[-6,-5],[6,-2],[-1,7]]){E(x,y,3.4);fill('#6b3a1d')}},
 bag(o){box(-44,-96,88,96,o.color||'#ff8a3d',24,8);box(-30,-48,60,38,dark(o.color||'#ff8a3d',.15),12,6);P([-18,-96],[0,-124,18,-96]);ink(8)},
 ball(o){E(0,0,34);fill('#fff');ink(7);P([0,-13],[12,-4],[8,11],[-8,11],[-12,-4],[0,-13]);fill(INK)},
 money(){box(-46,-26,92,52,'#5ed17a',6,6);E(0,0,16);fill('#d8ffd9');ink(5)},
 desk(o){box(-120,-104,240,22,'#e8a862',6,7);for(const x of[-104,88])box(x,-84,16,84,'#8b93b8',3,6);box(-92,-82,184,42,'#c98543',4,6)},
 door(o){box(-100,-430,200,430,'#7a4a2c',8,9);box(-82,-412,164,412,'#b06d3f',4,6);for(const y of[-390,-200])box(-60,y,120,160,'#c9824e',8,6);E(58,-196,11);fill('#ffd34d');ink(5)},
 book(o){const k=o.color||'#ff5a7a';box(-52,-36,104,72,dark(k,.2),8,7);box(-46,-32,92,60,'#fff8e6',4,0);box(-52,-40,104,66,k,8,7);box(-30,-24,60,22,lite(k,.6),5,4)},
 laptop(o){box(-70,-96,140,92,'#3a3560',10,7);box(-60,-86,120,72,o.color||'#58c7ff',5,0);P([-84,-4],[84,-4],[96,12],[-96,12],[-84,-4]);fill('#c9cfea');ink(6)},
 clock(o){vol(()=>E(0,0,54),'#fff6e2',[-40,-40,40,40],{d:8});E(0,0,54);ink(12,o.color||'#ff5a5f');E(0,0,60);ink(5);const a=(o.t??NOW)*(o.speed||1);P([0,0],[sin(a)*36,-cos(a)*36]);ink(7);P([0,0],[sin(a/12)*24,-cos(a/12)*24]);ink(8);E(0,0,6);fill('#ff5a5f')},
 cup(o){P([26,-46],[62,-48,56,-10],[46,4,24,-6]);ink(13);P([26,-46],[62,-48,56,-10],[46,4,24,-6]);ink(5,'#fff');vol(()=>P([-34,-62],[34,-62],[26,4],[0,12,-26,4],[-34,-62]),o.color||'#ffffff',[-30,-60,30,8],{d:8});E(0,-62,34,9);fill('#a5653f');ink(5)},
 cake(){box(-66,-58,132,58,'#ffd9a8',10,7);P([-66,-58],[-66,-84,-40,-84],[40,-84],[66,-84,66,-58],[56,-36,44,-56],[30,-32,16,-56],[0,-32,-14,-56],[-30,-32,-44,-56],[-56,-36,-66,-58]);fill('#ff7da6');ink(6);for(const x of[-30,0,30]){box(x-5,-118,10,34,'#fff',3,4);E(x,-128,7,11);fill('#ffd34d');ink(4)}},
 bat(){box(-9,-150,18,56,'#4b3a68',6,6);vol(()=>R(-24,-98,48,130,12),'#e8b877',[-20,-90,24,30],{d:8});P([0,-88],[0,20]);ink(3,'#b98545')},
 tv(o){box(-150,-190,300,176,'#2b2440',14,8);box(-136,-176,272,148,o.color||'#58c7ff',8,0);P([-120,-160],[-40,-160],[-90,-44],[-130,-44]);fill('rgba(255,255,255,.22)');box(-46,-14,92,14,'#4b3a68',5,6)},
 battery(o){const v=clamp(o.level??1);box(-60,-32,112,64,'#2b2440',12,7);box(-50,-22,92,44,'#4b4468',6,0);if(v>0)box(-50,-22,max(8,92*v),44,v<.25?'#ff4b4b':'#4fe07c',6,0);box(54,-14,12,28,'#2b2440',4,5)},
 gift(o){const k=o.color||'#7a5cff';box(-56,-86,112,86,k,8,7);box(-64,-104,128,28,lite(k,.2),8,7);box(-11,-104,22,104,'#ffd34d',0,5);for(const s of[-1,1]){P([0,-104],[s*50,-160,s*44,-112],[s*20,-98,0,-104]);fill('#ffd34d');ink(5)}},
 bomb(){P([20,-46],[34,-78,58,-70]);ink(7);E(60,-72,9+4*sin(NOW*30));fill('#ffd34d');ink(4,'#ff5a36');vol(()=>E(0,0,50),'#3c3560',[-36,-36,40,40],{d:9});E(-17,-18,11,8,-.6);fill('rgba(255,255,255,.75)')},
 crown(){P([-52,20],[-60,-34],[-28,-8],[0,-52],[28,-8],[60,-34],[52,20],[-52,20]);fill(lg(0,-50,0,20,'#ffe98a','#ffb52e'));ink(7);for(const[x,k]of[[-30,'#ff4f6b'],[0,'#4fc3ff'],[30,'#ff4f6b']]){E(x,6,7);fill(k);ink(4)}},
 rocket(){for(const s of[-1,1]){P([s*30,20],[s*70,60],[s*30,70],[s*30,20]);fill('#ff5a5f');ink(6)}P([-18,76],[0,150+16*sin(NOW*40),18,76]);fill('#ffb52e');ink(5,'#ff5a36');vol(()=>P([0,-120],[56,-50,34,76],[-34,76],[-56,-50,0,-120]),'#eef2ff',[-40,-100,40,70],{d:11});E(0,-26,18);fill('#58c7ff');ink(7)},
 star(){c.beginPath();for(let i=0;i<10;i++){const r=i%2?14:32,a=i*PI/5-PI/2;c.lineTo(cos(a)*r,sin(a)*r)}c.closePath();fill('#ffdf3d');ink(6)}};
function prop(n,o={}){if(REC)return;if(typeof n=='string'&&!PROP[n])throw Error('no prop called '+n+'; use one of '+Object.keys(PROP).join(' '));S(()=>{c.translate(o.x||0,o.y||0);c.rotate(o.rot||0);const s=o.s||1;c.scale(s*(o.flip?-1:1),s);(typeof n=='function'?n:PROP[n])(o)})}

/* ---------- PLACES ---------- */
const X0=-2200,XW=4400;
const floor=(a,b,l,n=14)=>{c.fillStyle=lg(0,-90,0,700,a,b);c.fillRect(X0,-90,XW,1500);S(()=>{c.globalAlpha=.4;for(let i=-n;i<=n;i++){P([i*110,-90],[i*470,1400]);ink(5,l)}for(let i=0;i<9;i++){const y=-90+i*i*15+i*16;P([X0,y],[-X0,y]);ink(4,l)}})};
const wall=(a,b)=>{c.fillStyle=lg(0,-1500,0,-90,a,b);c.fillRect(X0,-2000,XW,1910)};
const rays=(x,w,a=.22)=>S(()=>{c.globalCompositeOperation='screen';c.globalAlpha=a;P([x,-760],[x+w,-760],[x+w+620,500],[x+280,500]);c.fillStyle=lg(x,-760,x+400,500,'#fff2b0','#fff2b000');c.fill()});
const win=(x,y,w,h,sky=['#58c4ff','#d9f5ff'])=>{box(x-12,y-12,w+24,h+24,'#fff',10,8);c.fillStyle=lg(0,y,0,y+h,...sky);c.fillRect(x,y,w,h);S(()=>{R(x,y,w,h);c.clip();cloud(x+w*.62,y+h*.42,.62);c.fillStyle='#4fc06a';E(x+w*.2,y+h+10,w*.5,h*.3);c.fill()});P([x+w/2,y],[x+w/2,y+h]);ink(9,'#fff');P([x,y+h/2],[x+w,y+h/2]);ink(9,'#fff');R(x,y,w,h);ink(6)};
const cloud=(x,y,s=1)=>S(()=>{c.translate(x,y);c.scale(s,s);c.fillStyle='#fff';for(const[a,b,r]of[[-70,0,44],[-16,-26,60],[52,-6,48],[0,14,50]]){E(a,b,r);c.fill()}});
const sky=(a,b,d)=>{c.fillStyle=lg(0,-1500,0,-60,a,b,d||b);c.fillRect(X0,-2200,XW,2200)};
const house=(x,w,h,col,i)=>{box(x,-h,w,h+4,lg(x,-h,x+w,0,lite(col,.3),col,dark(col,.34)),4,8);S(()=>{c.globalAlpha=.3;for(let k=0;k<9;k++){const X=x+rnd(i*9+k)*(w-50)+8,Y=-h+30+rnd(i*5+k*3)*(h-90);R(X,Y,32,13,3);fill(k%2?lite(col,.5):dark(col,.4))}});box(x-14,-h-24,w+28,34,dark(col,.28),6,8);
 for(let y=-h+60;y<-250;y+=190)for(let k=0;k<2;k++){const X=x+w*(.16+k*.46);box(X,y,w*.24,104,i%2?'#ffe9a8':'#7fd0ff',6,7);P([X+w*.02,y+90],[X+w*.17,y+8]);ink(9,'rgba(255,255,255,.4)');for(const d of[-1,1])box(d<0?X-19:X+w*.24+1,y-4,18,112,dark(PAL[(i+3)%6],.12),3,5);box(X-14,y+104,w*.24+28,18,'#fff',4,6);if((i+k)%2==0)for(let g=0;g<4;g++){E(X+g*w*.075,y+98,15,13);fill(g%2?'#3fa35a':'#5cc26c');E(X+g*w*.075+4,y+92,6);fill(['#ff4f8b','#ffd34d','#ff7a3d'][(g+i)%3])}if((i+k)%3==0)for(let g=1;g<4;g++){P([X+w*.06*g,y],[X+w*.06*g,y+104]);ink(4)}}
 box(x+w*.36,-196,w*.3,200,i%2?'#2f8f83':'#a5482f',[w*.15,w*.15,0,0],8);E(x+w*.6,-94,7);fill('#ffd34d');ink(4);
 if(i%2){for(let k=0;k<5;k++){c.fillStyle=k%2?'#fff':'#ff5a5f';c.fillRect(x+8+k*(w-16)/5,-250,(w-16)/5,34)}R(x+8,-250,w-16,34);ink(6)}};
const PAL=['#ffb84d','#ff8f70','#7ccf9a','#f7d774','#c79bff','#6fc3e8'];
const PLACE={
 kitchen(){wall('#ffc27a','#ffe8c0');S(()=>{c.globalAlpha=.55;for(let y=-390;y<-90;y+=50)for(let x=X0;x<-X0;x+=74){const k=rnd(x*3+y);R(x+2,y+2,70,46,6);fill(k>.86?'#ffb45e':k>.6?'#fff6e2':'#ffe2b4');if(k>.93){E(x+37,y+25,12);fill('#e8604f')}}});
  c.fillStyle=lg(0,-90,0,560,'#f2c79a','#b0644a');c.fillRect(X0,-90,XW,1500);S(()=>{for(let r=0;r<9;r++){const y0=-90+r*r*11+r*18,y1=-90+(r+1)**2*11+(r+1)*18;for(let i=-16;i<16;i++)if((i+r)%2==0){const k0=1+(y0+90)/210,k1=1+(y1+90)/210;P([i*88*k0,y0],[(i+1)*88*k0,y0],[(i+1)*88*k1,y1],[i*88*k1,y1]);fill('rgba(166,70,58,.5)')}}});
  win(-250,-700,300,290);for(const x of[-236,-160,-84,-8]){box(x,-436,48,40,'#c4603a',5,6);for(const[a,b]of[[-16,-26],[0,-38],[16,-24]]){E(x+24+a,-440+b*.7,15,21,a*.03);fill(a?'#3fa35a':'#62c768');ink(4)}}
  P([-300,-722],[-250,-560,-296,-400],[-250,-400],[-196,-560,-190,-722]);fill(lg(-300,0,-190,0,'#ff8d6b','#e2574c'));ink(6);P([110,-722],[70,-560,106,-400],[60,-400],[16,-560,-2,-722]);fill(lg(0,0,110,0,'#ff8d6b','#d9493f'));ink(6);box(-320,-742,450,20,'#8b5433',8,6);
  for(const x of[-1180,-820,170,530,890]){box(x,-740,330,270,'#d94a45',12,8);for(const d of[16,172]){box(x+d,-724,142,238,'#f0685a',10,6);box(x+d+20,-702,102,194,'#f98272',8,5)}for(const d of[142,188]){E(x+d,-520,7);fill('#ffd34d');ink(4)}}
  box(-1500,-262,3000,40,'#fff4e0',8,8);c.fillStyle='rgba(120,50,40,.28)';c.fillRect(-1490,-222,2980,18);box(-1490,-216,2980,150,'#b93d42',0,8);for(let x=-1470;x<1470;x+=184){box(x,-196,168,122,'#e35a50',10,6);box(x+16,-180,136,90,'#ef7364',7,4);E(x+84,-186,8);fill('#ffd34d');ink(4)}
  for(let i=0;i<4;i++){P([196+i*52,-470],[196+i*52,-440]);ink(5);E(196+i*52,-416,21,25);fill(lg(180+i*52,-440,212+i*52,-396,'#eef2ff','#8390b8'));ink(5)}
  box(270,-306,210,48,'#4a4f72',8,7);for(let i=0;i<5;i++){P([330+i*17,-308],[326+i*17,-330,336+i*17,-338],[348+i*17,-322,342+i*17,-308]);fill(i%2?'#58b8ff':'#ffa53d')}S(()=>{c.translate(370,-330);box(-66,-70,132,68,'#a9b6dc',12,7);box(-72,-84,144,18,'#ccd6f3',8,6);E(0,-90,9);fill('#e2574c');ink(5);for(let i=0;i<4;i++){const u=(NOW*.45+i/4)%1;E(-30+i*20+sin(u*7+i)*12,-100-u*170,14+u*30);fill(`rgba(255,255,255,${(1-u)*.4})`)}});
  for(let i=0;i<5;i++){box(-560+i*62,-330,48,68,['#ff9f43','#58c78a','#ffd34d','#ff6b6b','#7f8cff'][i],9,6);box(-564+i*62,-344,56,18,'#fff',6,5)}
  box(-1010,-600,230,520,'#63c9cb',22,9);box(-1010,-600,230,176,'#86e3dd',22,8);box(-812,-530,12,70,'#fff',5,5);box(-812,-390,12,110,'#fff',5,5);rays(-300,320,.34)},
 classroom(){wall('#8fd6c2','#c7f0dd');c.fillStyle='#4aa88f';c.fillRect(X0,-250,XW,160);floor('#e0a868','#a5653f','#84472d');for(let i=0;i<14;i++){const x=-840+i*124,y=-790+(i%2)*10;P([x,y],[x+92,y],[x+46,y+76],[x,y]);fill(PAL[i%6]);ink(5)}P([X0,-792],[-X0,-792]);ink(5);for(const x of[-900,-700,-500,-300,-100,100,300,500,700,900]){box(x-70,-150,140,16,'#c98543',4,6);for(const d of[-58,46])box(x+d,-134,12,56,'#8b93b8',3,5);box(x-40,-176,54,26,PAL[(x/200+9|0)%6],4,5)}box(-420,-640,760,330,'#7a4a2c',10,9);box(-398,-618,716,286,'#23694f',4,6);S(()=>{c.globalAlpha=.85;word('2 + 2 = 5 ?',-150,-470,{size:74,color:'#fff',o:0});P([120,-420],[210,-420],[165,-500],[120,-420]);ink(6,'#fff');E(230,-560,38);ink(5,'#fff');P([-370,-400],[-300,-430,-230,-396]);ink(5,'#fff')});box(-120,-316,120,12,'#c9824e',4,5);box(-100,-326,34,10,'#fff',3,4);
  win(480,-650,270,290);win(840,-650,270,290);win(-800,-650,270,290);E(-470,-700,1);box(-560,-720,96,96,'#fff',48,8);P([-512,-672],[-512,-702]);ink(6);P([-512,-672],[-490,-664]);ink(6);rays(480,630)},
 bedroom(){wall('#7f86e8','#b7b4ff');S(()=>{c.globalAlpha=.25;for(let x=X0;x<-X0;x+=120)for(let y=-1400;y<-120;y+=120){E(x+(y/120%2?60:0),y,9);fill('#fff')}});floor('#c98a63','#7d4450','#6b3748');win(-160,-680,300,280,['#ff9d6b','#ffe0a3']);
  box(-1000,-330,46,330,'#8b5433',10,8);box(-980,-170,520,112,'#a8653d',10,8);box(-960,-226,500,96,'#ff7d9c',30,8);box(-940,-262,150,74,'#fff',26,7);for(let i=0;i<4;i++){E(-700+i*62,-180,12);fill('#ffd1dc')}
  for(let i=0;i<26;i++){const x=-900+i*72,y=-770+abs(sin(i*.55))*46;E(x,y,30);fill(rg(x,y,30,'rgba(255,226,130,.75)','rgba(255,226,130,0)'));E(x,y,8);fill(['#ffe14d','#ff8fb0','#8fe8ff'][i%3])}box(-470,-640,170,220,'#fff',8,7);box(-456,-626,142,192,'#5b3fd6',5,0);E(-385,-530,44);fill('#ffd34d');P([-440,-440],[-385,-520],[-330,-440]);fill('#ff7a9c');box(260,-560,250,30,'#a8653d',5,7);for(let i=0;i<6;i++)box(280+i*30,-640+(i%3)*14,26,80-(i%3)*14,PAL[i],3,5);box(470,-660,1,1,'#fff',0,0);E(-10,90,430,74);fill('#ff9f5a');ink(8);E(-10,90,320,50);fill('#ffd28a');ink(5);rays(-160,300,.26)},
 gali(o){sky('#3aa8ff','#a9e4ff','#fff3c9');const s=(o.scroll||0);for(let i=0;i<5;i++)cloud(((i*620-s*.12+NOW*14)%3200+3200)%3200-1600,-1000+(i%3)*130,1.1);
  for(const L of[[.45,250,'far'],[1,340,'near']]){const w=L[1],off=((s*L[0])%(w*6)+w*6)%(w*6);S(()=>{if(L[2]=='far'){c.globalAlpha=1;c.translate(0,-60)}for(let i=-1;i<13;i++){const x=i*w-off-1400+(L[2]=='far'?0:0);if(x>1700||x<-1900)continue;const k=((i%6)+6)%6,h=(L[2]=='far'?560:430)+rnd(k+3)*200,col=L[2]=='far'?mix(PAL[(k+2)%6],'#bfe6ff',.5):PAL[k];house(x,w-(L[2]=='far'?6:26),h,col,k)}})}
  for(const[y,d]of[[-640,80],[-600,60]]){P([X0,y],[-600,y+d,0,y],[700,y+d,-X0,y-20]);ink(4)}for(let i=0;i<9;i++){const x=((i*132-s*1)%1500+1500)%1500-750;P([x,-606],[x+64,-606],[x+58,-520+sin(NOW*3+i)*6],[x+30,-508,x+6,-520]);fill(PAL[(i*5)%6]);ink(5)}S(()=>{c.globalCompositeOperation='screen';for(let i=0;i<4;i++){const x=-900+i*420;P([x,-1300],[x+170,-1300],[x+760,300],[x+430,300]);fill(lg(x,-1200,x+500,200,'rgba(255,226,140,.34)','rgba(255,226,140,0)'))}});c.fillStyle=lg(0,-90,0,620,'#f0c795','#a57a80','#6a4b70');c.fillRect(X0,-60,XW,1500);S(()=>{for(let r=0;r<8;r++){const y=-40+r*r*9+r*24,h=20+r*7;for(let i=0;i<30;i++){const w=130+r*14,x=((i*w+r%2*60-s*(1+r*.05))%(30*w)+30*w)%(30*w)-15*w;R(x,y,w-9,h,9);fill(rnd(i*7+r)>.5?'rgba(255,232,196,.26)':'rgba(90,50,90,.15)')}}});box(X0,-76,XW,34,'#f7e3c4',0,7);
  S(()=>{c.globalAlpha=.5;for(let i=-3;i<40;i++){const x=((i*150-s*1.25)%4500+4500)%4500-2250;P([x,40+rnd(i)*170],[x+64,40+rnd(i)*170]);ink(8,'#7a5660')}})},
 chhat(o){sky('#3b2a9c','#d4508f','#ffb765');E(330,-430,520);fill(rg(330,-430,520,'rgba(255,240,170,.85)','rgba(255,170,90,.3)','rgba(255,150,90,0)'));E(330,-430,104);fill('#fff6cf');const s=o.scroll||0;for(let i=0;i<6;i++){const x=((i*560-s*.1+NOW*10)%3200+3200)%3200-1600,y=-1000+(i%3)*150;S(()=>{c.globalAlpha=.75;c.translate(x,y);for(const[a,b,r]of[[-90,0,40],[-30,-20,58],[44,-6,50],[100,8,34]]){E(a,b,r*1.35,r*.8);fill(lg(0,-50,0,50,'#ffd9c2','#c9569a'))}})}
  for(const[k,col,hh]of[[.22,'#b3559c',300],[.45,'#6f3a94',210]])for(let i=-2;i<24;i++){const w=200,x=((i*w-s*k)%4800+4800)%4800-2400,h=hh+rnd(i+k*90)*230;c.fillStyle=lg(0,-h,0,0,lite(col,.12),dark(col,.2));c.fillRect(x,-h,w+2,h);for(let g=0;g<6;g++)if(rnd(i*7+g+k)>.42){c.fillStyle=rnd(i+g)>.5?'#ffe08a':'#ffb45e';c.fillRect(x+24+g%2*86,-h+30+(g>>1)*60,30,36)}if(i%4==0){c.fillStyle=dark(col,.2);c.fillRect(x+50,-h-70,90,70);E(x+95,-h-70,45,18);c.fill()}if(i%3==1){P([x+100,-h],[x+100,-h-120]);ink(5,dark(col,.3));P([x+70,-h-96],[x+130,-h-96]);ink(4,dark(col,.3))}}
  for(let i=0;i<4;i++)S(()=>{c.translate(-460+i*300+sin(NOW*1.3+i)*36,-840+(i%2)*170+cos(NOW*1.1+i)*24);c.rotate(.6+sin(NOW*2+i)*.2);P([0,-46],[40,0],[0,46],[-40,0],[0,-46]);fill(['#ff4f7b','#ffe14d','#5ee0c0','#7a5cff'][i]);ink(5);P([0,46],[-20,100,20,150]);ink(4)});
  c.fillStyle=lg(0,-40,0,620,'#ffb07a','#a4547e','#4f2f6b');c.fillRect(X0,-40,XW,1500);S(()=>{for(let r=0;r<7;r++)for(let i=0;i<24;i++){const w=190+r*22,y=-10+r*r*12+r*30,x=((i*w+r%2*90-s*(1+r*.05))%(24*w)+24*w)%(24*w)-12*w;R(x,y,w-10,24+r*10,5);fill(rnd(i*3+r)>.5?'rgba(255,214,170,.2)':'rgba(80,30,90,.14)')}});
  for(let i=-2;i<32;i++){const x=((i*170-s)%5100+5100)%5100-2550;box(x,-136,124,108,'#f59a78',5,7);box(x+30,-112,64,60,'#a8507a',30,5);if(i%5==0){box(x+20,-186,80,52,'#c4603a',7,6);for(const a of[-22,0,22]){E(x+60+a,-200-abs(a)*-.3,20,28,a*.02);fill(a?'#3a9a5c':'#5cc26c');ink(4)}}}box(X0,-156,XW,30,'#ffd3a3',0,7);
  {const x=((900-s)%2600+2600)%2600-1300;box(x-70,-430,140,18,'#7a4a6a',3,6);for(const d of[-60,48])box(x+d,-412,12,260,'#7a4a6a',2,5);box(x-84,-590,168,164,'#3f8fd6',26,8);for(const y of[-550,-508,-466]){P([x-84,y],[x+84,y]);ink(5)}}},
 park(){sky('#38a8ff','#b9ecff','#f4ffe0');cloud(-400,-820,1.4);cloud(480,-900,1.1);for(let i=0;i<9;i++){E(-1500+i*380,-60,300,230);fill(i%2?'#7ed67d':'#69c873')}for(const x of[-720,-330,380,800]){box(x-20,-300,40,260,'#9a5b38',8,7);for(const[a,b,r]of[[-60,-340,86],[60,-340,86],[0,-430,104]]){E(x+a,b,r);fill('#3fae5d');ink(8)}E(x-24,-450,44,30,-.5);fill('#6fd47a');for(const[a,b,r]of[[-30,-350,80],[40,-350,80]]){E(x+a,b,r);fill('#3fae5d')}}c.fillStyle=lg(0,-60,0,600,'#8be07a','#3c9a58');c.fillRect(X0,-60,XW,1500);P([-200,1400],[-60,300,40,-60],[160,-60],[200,300,700,1400]);fill('#f2d79c')},
 bazaar(){sky('#4fb8ff','#c8efff','#fff1c4');cloud(-420,-900,1.1);cloud(420,-980,.9);S(()=>{c.translate(0,-40);for(let i=-7;i<8;i++)house(i*290-140,276,560+rnd(i+20)*190,mix(PAL[((i%6)+6)%6],'#ffe2b8',.35),((i%6)+6)%6+1)});
  for(let i=0;i<30;i++){const x=-1450+i*100,y=-690+abs(sin(i*.5))*70;E(x,y,34);fill(rg(x,y,34,'rgba(255,232,140,.8)','rgba(255,232,140,0)'));E(x,y,10);fill('#fff3b0');ink(4)}c.fillStyle=lg(0,-90,0,620,'#e9b98a','#a96f68','#6f4668');c.fillRect(X0,-90,XW,1500);S(()=>{for(let r=0;r<8;r++)for(let i=-18;i<18;i++){const w=120+r*20;R(i*w+(r%2)*w/2,-74+r*r*11+r*26,w-9,24+r*8,8);fill(rnd(i*5+r)>.5?'rgba(255,236,200,.2)':'rgba(80,30,80,.12)')}});
  for(let k=-3;k<4;k++){const x=k*460-10,a=['#ff5a5f','#2fae8f','#7a5cff','#ff9f2e'][((k%4)+4)%4];for(const d of[-180,168])box(x+d,-470,14,400,'#8b5433',3,6);box(x-190,-190,380,120,'#b06d3f',8,8);for(let q=0;q<5;q++)box(x-180+q*74,-176,64,92,'#c9824e',6,4);for(let row=0;row<3;row++)for(let q=0;q<9-row*2;q++){const X=x-150+row*36+q*37;E(X,-204-row*28,20);fill(['#ff8a3d','#ff4f5e','#8ccf4d','#ffd34d'][(((k+q/3|0)%4)+4)%4]);ink(4);E(X-6,-211-row*28,5,4);fill('rgba(255,255,255,.7)')}
   for(let q=0;q<8;q++){P([x-206+q*51.5,-500],[x-155+q*51.5,-500],[x-150+q*51.5,-420],[x-178+q*51.5,-398,x-206+q*51.5,-420]);fill(q%2?'#fff6e2':a);ink(5)}box(x-212,-520,424,28,dark(a,.12),8,6)}rays(-500,420,.24)},
 lounge(){wall('#ff9d7a','#ffd9b0');S(()=>{c.globalAlpha=.3;for(let x=X0;x<-X0;x+=90){c.fillStyle=(x/90|0)%2?'#fff0d8':'#ffb48f';c.fillRect(x,-2000,45,1910)}});box(X0,-118,XW,30,'#fff2df',0,6);floor('#c98a63','#84503f','#6b3a35');win(-590,-690,250,310);win(400,-690,250,310);for(const[x,k]of[[-600,1],[-360,1],[390,1],[630,1]])S(()=>{P([x-34,-720],[x+30,-720],[x+18,-480,x+40,-300],[x-40,-300],[x-14,-480,x-34,-720]);fill(lg(x-40,0,x+40,0,'#6fd0c0','#2f9b8f'));ink(6)});
  box(-190,-660,150,190,'#fff',8,7);box(-176,-646,122,162,'#8fd6ff',4,0);E(-115,-580,30);fill('#ffd34d');box(20,-640,190,130,'#fff',8,7);box(34,-626,162,102,'#ffb0c8',4,0);P([34,-524],[90,-590,130,-548],[160,-580,196,-524]);fill('#7a5cff');
  E(0,130,520,90);fill('#c7488f');ink(8);E(0,130,430,68);fill('#ff8fb8');ink(5);E(0,130,250,36);fill('#ffd1e2');vol(()=>R(-330,-330,660,240,60),'#5b6ff0',[-300,-330,300,-90],{d:18});for(const x of[-210,0,210])vol(()=>R(x-102,-210,204,100,26),'#7488ff',[x-90,-200,x+90,-110],{d:10});for(const x of[-370,290])vol(()=>R(x,-260,84,200,34),'#4c5fe0',[x,-260,x+80,-60],{d:10});for(const[x,k]of[[-230,'#ffd34d'],[220,'#ff7d9c']])S(()=>{c.translate(x,-250);c.rotate(x<0?-.2:.2);box(-46,-46,92,92,k,20,7)});
  box(520,-300,14,230,'#8b5433',3,6);P([466,-300],[590,-300],[560,-410],[496,-410],[466,-300]);fill('#ffe08a');ink(7);E(528,-260,230);fill(rg(528,-300,230,'rgba(255,230,140,.4)','rgba(255,230,140,0)'));box(-560,-150,90,90,'#e2703a',12,7);for(const a of[-34,0,34]){E(-515+a,-216+abs(a)*.5,24,62,a*.014);fill(a?'#3fa35a':'#62c768');ink(5)}rays(-560,300,.26)},
 office(){wall('#a9c4f5','#dfeaff');floor('#8f9cc9','#5a6397','#4b5488');for(const x of[-1160,-700,-240,220,680])S(()=>{box(x,-760,420,470,'#fff',8,8);c.fillStyle=lg(0,-750,0,-300,'#5bbcff','#e8f8ff');c.fillRect(x+12,-748,396,446);R(x+12,-748,396,446);c.clip();for(let i=0;i<6;i++){const h=140+rnd(i+x)*220;box(x+i*76,-302-h,66,h,mix('#8a93d8','#cfe4ff',rnd(i*3+x)),4,4);for(let g=0;g<8;g++){c.fillStyle=rnd(i+g+x)>.5?'#fff3b0':'#b7c6f2';c.fillRect(x+i*76+10+(g%2)*28,-288-h+(g>>1)*36,16,20)}}cloud(x+280,-660,.6)});
  for(const x of[-880,-330,330,880]){box(x-170,-216,340,24,'#e8b877',6,7);box(x-156,-192,20,132,'#7a83b5',3,6);box(x+136,-192,20,132,'#7a83b5',3,6);S(()=>{c.translate(x,-218);prop('laptop',{s:.85})});for(let i=0;i<4;i++)box(x+84,-230-i*13,64,13,['#fff','#ffe08a','#fff','#ffb0c8'][i],2,4)}
  for(const x of[-560,0,560]){box(x-90,-1010,180,26,'#fff',8,6);P([x-90,-984],[x+90,-984],[x+260,-60],[x-260,-60]);fill('rgba(255,255,230,.12)')}box(-60,-190,100,120,'#c9713d',12,7);for(const a of[-40,-14,14,40]){E(-10+a,-250+abs(a)*.6,22,74,a*.014);fill(abs(a)>20?'#2f8f5a':'#58c072');ink(5)}},
 raat(o){sky('#120b3d','#3a2487','#8a4fb0');for(let i=0;i<90;i++){const x=-1700+rnd(i)*3400,y=-1500+rnd(i+200)*1150;E(x,y,1.6+rnd(i+9)*3.4);c.globalAlpha=.45+.55*abs(sin(NOW*1.6+i));fill('#fff');c.globalAlpha=1}E(250,-760,260);fill(rg(250,-760,260,'rgba(255,244,200,.55)','rgba(255,244,200,0)'));E(250,-760,92);fill('#fff4cf');for(const[x,y,q]of[[222,-790,17],[276,-738,22],[232,-722,11]]){E(x,y,q);fill('#ead9ac')}const s=o.scroll||0;
  for(let i=-1;i<14;i++){const w=300,x=((i*w-s*.6)%4200+4200)%4200-2100;S(()=>house(x,274,430+rnd(i+4)*230,mix(PAL[((i%6)+6)%6],'#3a2a86',.66),((i%6)+6)%6))}c.fillStyle=lg(0,-90,0,620,'#5a4596','#35276b','#1e1546');c.fillRect(X0,-60,XW,1500);box(X0,-76,XW,30,'#7a66bd',0,6);for(let i=0;i<8;i++){const x=((i*560-s)%4480+4480)%4480-2240;box(x-8,-470,16,410,'#2b2055',4,6);P([x,-466],[x+50,-500,x+84,-462]);ink(13);E(x+84,-444,24,18);fill('#fff1b0');ink(5);P([x+66,-436],[x+102,-436],[x+250,90],[x-90,90]);fill(lg(0,-436,0,90,'rgba(255,240,170,.5)','rgba(255,240,170,0)'));E(x+84,70,190,34);fill('rgba(255,236,160,.22)')}},
 space(){c.fillStyle=rg(0,-400,1500,'#4b2aa8','#22105f','#0c0530');c.fillRect(X0,-2200,XW,4400);for(let i=0;i<150;i++){const x=-1900+rnd(i)*3800,y=-1700+rnd(i+300)*2300;c.globalAlpha=.4+.6*abs(sin(NOW*1.4+i*2));E(x,y,1.5+rnd(i+5)*4);fill(['#fff','#ffe9a8','#b9d8ff'][i%3])}c.globalAlpha=1;for(const[x,y,q,k]of[[-250,-820,130,'#ff8f5a'],[300,-640,76,'#5ee0c0']]){vol(()=>E(x,y,q),k,[x-q,y-q,x+q,y+q],{d:q*.16});S(()=>{E(x,y,q-6);c.clip();for(let i=0;i<4;i++){E(x-q*.3+i*q*.26,y-q*.5+i*q*.36,q*.7,q*.09,-.2);fill('rgba(255,255,255,.2)')}})}S(()=>{c.translate(-250,-820);c.rotate(-.3);c.beginPath();c.ellipse(0,0,210,44,0,.12*PI,.88*PI);ink(20);c.beginPath();c.ellipse(0,0,210,44,0,.12*PI,.88*PI);ink(10,'#ffe0a3')});
  vol(()=>E(0,900,1500,980),'#cfc7e6',[-900,-60,900,900],{d:20});for(const[x,y,q]of[[-260,60,70],[230,110,96],[-60,250,130],[430,20,44],[-470,190,80]]){E(x,y,q,q*.3);fill('#a99fcc');ink(5,'#8478b0');E(x+5,y+q*.07,q*.82,q*.2);fill('#968bbd')}},
 void(o){const a=o.colors||['#ffd23d','#ff5a36'];c.fillStyle=rg(0,-280,1300,lite(a[0],.35),a[0],a[1]||a[0],dark(a[1]||a[0],.35));c.fillRect(X0,-2200,XW,4400);S(()=>{c.translate(0,-280);c.rotate(NOW*.25);c.globalAlpha=.32;for(let i=0;i<18;i++){c.rotate(TAU/18);P([0,0],[2600,-210],[2600,210]);fill(lg(0,0,1500,0,'rgba(255,255,255,.95)','rgba(255,255,255,.1)'))}})}};

/* ---------- WORDS AND EFFECTS ---------- */
function word(s,x,y,o={}){if(REC)return;S(()=>{c.translate(x,y);c.rotate(o.rot||0);const k=o.s??1;if(k<=0)return;c.scale(k,k);c.font=`${o.italic===false?'':'italic '}900 ${o.size||110}px KahaniFont, "Noto Sans Devanagari", "Noto Nastaliq Urdu", "DejaVu Sans", sans-serif`;c.letterSpacing=(o.size||110)*.025+'px';c.textAlign='center';c.textBaseline='alphabetic';const w=o.o??(o.size||110)*.24;if(OVER){const m=c.measureText(s).width+w,fit=(OVER*.94-2*abs(x))/m;if(fit<1&&fit>.3)c.scale(fit,fit)}c.lineJoin='round';if(w){c.strokeStyle=INK;c.lineWidth=w;c.strokeText(s,0,w*.22);c.strokeText(s,0,0)}c.fillStyle=o.color||'#fff';c.fillText(s,0,0);if(LOG&&!BG){const z=o.size||110,w2=c.measureText(s).width/2,m=spot(0,-z*.36);LOG.push({k:OVER?'word':'sign',s,x:m[0],y:m[1],rx:(w2+w/2)*m[2]/W,ry:z*.5*m[2]/H,px:z*m[2]/W})}})}
// speech bubble: x,y is the middle of the bubble, `to` is the mouth it points at
function say(s,x,y,o={}){if(REC)return;const k=o.s??1;if(k<=0)return;const L=String(s).split('\n'),z=o.size||44;S(()=>{c.font=`800 ${z}px KahaniFont, "Noto Sans Devanagari", "Noto Nastaliq Urdu", "DejaVu Sans", sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=max(...L.map(l=>c.measureText(l).width))/2+z*.75,h=L.length*z*.62+z*.55;if(OVER){const Y=OVER*H/W/2;x=clamp(x,-OVER/2+w+14,OVER/2-w-14);y=clamp(y,-Y*.955+h,Y*.8-h)}const to=o.to||[x,y+h+70],tx=to[0]-x,ty=max(to[1]-y,h+40)*(to[1]<y?0:1)+(to[1]<y?to[1]-y:0),f=o.color||'#ffffff',side=clamp(tx,-w+50,w-50),p=()=>{const q=ty>0?h:-h;P([side-24,q*.82],[side+tx*.08,(q+ty)*.5,lerp(side,tx,.8),lerp(q,ty,.8)],[side+20,(q+ty)*.42,side+28,q*.82])};
 c.translate(x,y);c.scale(k,k);p();ink(15);R(-w,-h,w*2,h*2,min(h,46));fill(f);ink(7);p();fill(f);R(-w+9,h-20,w*2-18,10,5);fill('rgba(90,60,160,.12)');c.fillStyle=o.ink||INK;L.forEach((l,i)=>c.fillText(l,0,(i-(L.length-1)/2)*z*1.22+z*.05));if(LOG){const m=spot(0,0);LOG.push({k:OVER?'word':'sign',s:L.join(' '),x:m[0],y:m[1],rx:w*m[2]/W,ry:h*m[2]/H,px:z*m[2]/W})}})}
const FX={
 speed(col='#fff',a=.8){S(()=>{c.translate(0,-280);c.globalAlpha=a;const k=Math.floor(NOW*12);for(let i=0;i<46;i++){const g=i/46*TAU+rnd(i+k)*.1,r=430+rnd(i*3+k)*230;P([cos(g)*r,sin(g)*r],[cos(g-.014)*1900,sin(g-.014)*1900],[cos(g+.014)*1900,sin(g+.014)*1900]);fill(col)}})},
 wind(n=16,col='#fff'){S(()=>{c.globalAlpha=.6;for(let i=0;i<n;i++){const x=1300-((NOW*3400+rnd(i)*2900)%2900),y=-760+rnd(i+40)*860;P([x,y],[x+160+rnd(i)*240,y]);ink(4+rnd(i+7)*6,col)}})},
 burst(x,y,p,s=1,col=['#fff','#ffe14d','#ff5a36']){if(p<=0||p>=1)return;S(()=>{c.translate(x,y);const k=back(min(1,p*3))*s*(1-inn(p)*.3);c.globalAlpha=1-inn(p);[[1.25,col[2]],[.98,col[1]],[.66,col[0]]].forEach(([m,f],j)=>{c.beginPath();for(let i=0;i<26;i++){const r=(i%2?120:235+rnd(i+j)*90)*m*k,a=i/26*TAU+j*.1;c.lineTo(cos(a)*r,sin(a)*r)}c.closePath();fill(f);ink(9)})})},
 trail(pts,col='#fff'){if(pts.length<2)return;S(()=>{c.setLineDash([26,22]);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));ink(17);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));ink(8,col)})},
 arrow(x0,y0,x1,y1,b=-120,p=1){const mx=(x0+x1)/2,my=(y0+y1)/2+b;p=clamp(p);if(!p)return;const q=u=>[(1-u)**2*x0+2*u*(1-u)*mx+u*u*x1,(1-u)**2*y0+2*u*(1-u)*my+u*u*y1],d=()=>{c.beginPath();for(let u=0;u<=p;u+=.03)c.lineTo(...q(u))};d();ink(42);const[x,y]=q(p),[a,e]=q(max(0,p-.06)),h=()=>S(()=>{c.translate(x,y);c.rotate(Math.atan2(y-e,x-a));P([44,0],[-26,-44],[-26,44],[44,0])});h();ink(18);d();ink(24,'#ffdf2e');h();fill('#ffdf2e')},
 dust(x,y,p,s=1){if(p<=0||p>=1)return;S(()=>{c.globalAlpha=1-p;for(let i=0;i<7;i++){const a=PI+rnd(i)*PI;E(x+cos(a)*150*out(p)*s*(i%2?1:-1),y-abs(sin(a))*70*out(p)*s,(24+rnd(i+5)*22)*s*(1-p*.4));fill('#fff');ink(5,'#c9b3a6')}})},
 stars(x,y,t,r=100){for(let i=0;i<5;i++){const a=t*4+i*TAU/5;prop('star',{x:x+cos(a)*r,y:y+sin(a)*r*.3,s:.7+sin(a)*.15,rot:a})}},
 mark(s,x,y,p,o={}){word(s,x,y,{size:170,color:'#ffe14d',s:back(clamp(p)),rot:sin(NOW*10)*.06,...o})},
 glint(x,y,p){if(p<=0||p>=1)return;S(()=>{c.translate(x,y);c.rotate(p*2);const k=sin(p*PI);for(let i=0;i<4;i++){c.rotate(PI/2);P([0,0],[12*k,-14*k],[0,-130*k],[-12*k,-14*k]);fill('#fff')}E(0,0,60*k);fill('rgba(255,255,255,.35)')})}};
const A={char,prop,word,say,said,fx:FX,place:PLACE,PROP,MOOD,seg,ease,out,inn,back,lerp,clamp,rnd,sin,cos,PI,mix,dark,lite,P,E,R,S,box,cel,vol,fill,ink,get c(){return c},get tall(){return H>W}};

/* ---------- FILM ---------- */
let MAKE=null;const LAY={},layer=(n,w,h)=>{w=Math.round(w);h=Math.round(h);let q=LAY[n];if(!q||q.canvas.width!=w||q.canvas.height!=h){let v;if(MAKE)v=MAKE(w,h);else{v=document.createElement('canvas');v.width=w;v.height=h}q=LAY[n]=v.getContext('2d')}return q};
function init(canvas,story,extra={}){W=canvas.width;H=canvas.height;c=canvas.getContext('2d');CAST=story.cast||{};if(extra.make)MAKE=extra.make;if(extra.loud){const L=extra.loud;LOUD=t=>L[Math.floor(t*30)]||0}
 TIMES=extra.times||null;const base=H>W?W/760:H/860;let at=0;const sc=story.scenes.map((s,i)=>{let d=s.dur;if(extra.times&&s.lines!=null){const l=[].concat(s.lines),n=extra.times[l[l.length-1]+1];d=(n?n.start:extra.total)-at}if(!(d>0))throw Error('scene '+i+(s.lines!=null?' has lines, so run the voice command and pass --voice; its lines must follow the scene before':' needs dur, or lines with a voice'));const o={...s,start:at,dur:d,i};SCN=o;if(typeof s.sfx=='function')o.sfx=s.sfx(A);at+=d;return o});
 const paint=(s,t)=>{SCN=s;const p=clamp(t/s.dur),k={x:0,y:-250,z:1,r:0,shake:0,...(s.cam?s.cam(t,p,A):{})},q=k.shake*(H>W?.8:1),f=Math.floor(t*30);NOW=t;
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);c.translate(W/2+(rnd(f)-.5)*2*q,H/2+(rnd(f+50)-.5)*2*q);c.rotate(k.r);c.scale(base*k.z,base*k.z);c.translate(-k.x,-k.y);
  NOW=s.start+t;const nn=NOW;NOW=t;const bg=typeof s.place=='function'?s.place:PLACE[s.place];if(!bg)throw Error('no place called '+s.place+'; use one of '+Object.keys(PLACE).join(' '));
  const main=c,soft=s.place=='void'?.6:(H>W?420/W:640/W),b=layer('bg',W*soft,H*soft);b.setTransform(soft,0,0,soft,0,0);b.globalAlpha=1;const m=[base*k.z,k.r,W/2+(rnd(f)-.5)*2*q,H/2+(rnd(f+50)-.5)*2*q];b.translate(m[2],m[3]);b.rotate(m[1]);b.scale(m[0],m[0]);b.translate(-k.x,-k.y);c=b;BG=1;const bo=s.bg?s.bg(t,p,A)||{}:{};S(()=>bg({...bo,A}));if(bo.night){c.globalCompositeOperation='multiply';c.fillStyle='rgba(64,48,150,'+(bo.night===true?.86:min(1,bo.night))+')';c.fillRect(-3000,-3000,6000,6000);c.globalCompositeOperation='source-over'}BG=0;c=main;
  S(()=>{c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(b.canvas,0,0,W,H)});PREV=null;{const main2=c,L0=LOG;LOG=null;c=layer('rec',2,2);PREV=[1,2,3].map(i=>{REC={};CNT={};const u=t-i/30;if(u<0)return null;NOW=u;S(()=>s.draw(u,clamp(u/s.dur),A));return REC}).filter(Boolean);REC=null;CNT={};NOW=t;c=main2;LOG=L0;if(!PREV.length)PREV=null}S(()=>s.draw(t,p,A));
  c.setTransform(1,0,0,1,0,0);{const g=layer('glow',W/12,H/12);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(c.canvas,0,0,g.canvas.width,g.canvas.height);c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.5;c.drawImage(g.canvas,0,0,W,H);c.globalCompositeOperation='screen';c.globalAlpha=.07;c.drawImage(g.canvas,0,0,W,H);c.restore();const l=c.createLinearGradient(0,0,W,H);l.addColorStop(0,'rgba(255,206,110,.16)');l.addColorStop(.5,'rgba(255,214,130,0)');l.addColorStop(1,'rgba(60,20,130,.2)');c.fillStyle=l;c.fillRect(0,0,W,H)}
  c.setTransform(1,0,0,1,0,0);const v=c.createRadialGradient(W/2,H*.46,min(W,H)*.45,W/2,H/2,max(W,H)*.72);v.addColorStop(0,'rgba(20,8,50,0)');v.addColorStop(1,'rgba(20,8,60,.36)');c.fillStyle=v;c.fillRect(0,0,W,H);
  c.setTransform(base,0,0,base,W/2,H/2);if(s.over){OVER=W/base;S(()=>s.over(t,p,A));OVER=0}};
 return{total:at,scenes:sc,look(T){LOG=[];this.seek(T);const l=LOG;LOG=null;return l},seek(T){let s=sc[sc.length-1];for(const q of sc)if(T<q.start+q.dur){s=q;break}const t=max(0,T-s.start);const L=LOUD;LOUD=()=>L(T);paint(s,t);LOUD=L;
  const cut=s.i&&s.cut!=='hard'?1-seg(t,0,.2):0;if(cut>0){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;if(s.cut=='flash'){c.fillStyle=`rgba(255,255,255,${cut})`;c.fillRect(0,0,W,H)}else{const e=.3+.7*ease(1-cut);c.fillStyle=INK;c.beginPath();c.moveTo(W*(e*1.4-.1),0);c.lineTo(W*1.6,0);c.lineTo(W*1.6,H);c.lineTo(W*(e*1.4-.3),H);c.fill();c.fillStyle='#ffdf2e';c.beginPath();c.moveTo(W*(e*1.4-.1),0);c.lineTo(W*(e*1.4),0);c.lineTo(W*(e*1.4-.2),H);c.lineTo(W*(e*1.4-.3),H);c.fill()}}}}}
G.Kahani={init,A};
})(typeof window!='undefined'?window:globalThis);
