#!/usr/bin/env node
// node film.js sheet  story.js [--size 1920x1080]            one picture with 3 moments of every scene
// node film.js check  story.js [--size ..]               finds mistakes: words cut off or over a face, faces out of frame, still or silent scenes
// node film.js still  story.js 4.2 [--size ..]               one frame
// node film.js voice  voice.mp3 script.txt                   timing of every script line -> times.json
// node film.js render story.js [--voice voice.mp3] [--size ..] [--budget 80]   makes film.mp4; run again if it says CONTINUE
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process'),crypto=require('crypto');
const [,,cmd,file,...rest]=process.argv,opt=(k,d)=>{const i=rest.indexOf('--'+k);return i<0?d:rest[i+1]};
const FPS=30,[W,H]=opt('size','1920x1080').split('x').map(Number),out=path.resolve(opt('out','out'));
const sh=(a,o={})=>cp.execFileSync('ffmpeg',['-v','error','-y',...a],{maxBuffer:1<<30,...o});
const dir=__dirname,engine=fs.readFileSync(dir+'/engine.js','utf8'),font=fs.readFileSync(dir+'/../assets/font.woff2');
const pcm=(f,r=44100)=>{const b=cp.execFileSync('ffmpeg',['-v','error','-i',f,'-ac','1','-ar',String(r),'-f','f32le','-'],{maxBuffer:1<<30});return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length-b.length%4))};
const loudness=x=>{const n=1470,a=[];for(let i=0;i<x.length;i+=n){let s=0;for(let j=i;j<Math.min(x.length,i+n);j++)s+=x[j]*x[j];a.push(Math.sqrt(s/n))}const p=[...a].sort((x,y)=>x-y)[Math.floor(a.length*.95)]||1;return a.map(v=>Math.min(1,v/p))};

/* two ways to draw: a small canvas package, or the Chromium that comes with Playwright */
const tryReq=n=>{for(const p of[process.cwd(),dir,cp.execSync('npm root -g').toString().trim()+'/..'])try{return require(require.resolve(n,{paths:[p]}))}catch(e){}};
async function painter(story,extra){
 let C=opt('with')=='browser'?null:tryReq('@napi-rs/canvas');let P=C?null:tryReq('playwright')||tryReq('playwright-core');
 if(!C&&!P){console.log('installing the canvas package');cp.execSync('npm install --no-audit --no-fund @napi-rs/canvas',{stdio:'inherit'});C=tryReq('@napi-rs/canvas')}
 if(C){C.GlobalFonts.register(font,'KahaniFont');(0,eval)(engine);const cv=C.createCanvas(W,H),f=globalThis.Kahani.init(cv,(0,eval)(story),{...extra,make:(w,h)=>C.createCanvas(w,h)});
  return{total:f.total,scenes:f.scenes.map(s=>({start:s.start,dur:s.dur,sfx:s.sfx})),raw:1,look:async t=>f.look(t),frame:async t=>{f.seek(t);return Buffer.from(cv.data())},jpg:async t=>{f.seek(t);return cv.encode('jpeg',92)},close(){}}}
 const b=await P.chromium.launch({args:['--no-sandbox']}),g=await b.newPage();await g.setContent('<canvas></canvas>');await g.evaluate(async f=>{const x=new FontFace('KahaniFont','url(data:font/woff2;base64,'+f+')',{});document.fonts.add(await x.load())},font.toString('base64'));
 await g.addScriptTag({content:engine});const i=await g.evaluate(([s,e,w,h])=>{const c=window.cv=document.querySelector('canvas');c.width=w;c.height=h;window.film=Kahani.init(c,(0,eval)(s),e);return{total:film.total,scenes:film.scenes.map(s=>({start:s.start,dur:s.dur,sfx:s.sfx}))}},[story,extra,W,H]);
 const jpg=async t=>Buffer.from(await g.evaluate(t=>{film.seek(t);return cv.toDataURL('image/jpeg',.94).slice(23)},t),'base64');return{...i,look:t=>g.evaluate(t=>film.look(t),t),jpg,frame:jpg,close:()=>b.close()}}

/* sound effects made here, so nothing is downloaded and nothing has a copyright owner */
const SR=44100,nz=()=>Math.random()*2-1,PI2=Math.PI*2;
const syn=(d,f)=>{const a=new Float32Array(d*SR|0);let s={p:0,l:0,h:0};for(let i=0;i<a.length;i++)a[i]=f(i/SR,i/a.length,s);return a};
const tone=(s,f)=>(s.p+=PI2*f/SR,Math.sin(s.p)),low=(s,x,k)=>s.l+=(x-s.l)*k;
const SFX={pop:()=>syn(.13,(t,u,s)=>tone(s,300+900*u)*(1-u)**2*.8),tick:()=>syn(.06,(t,u,s)=>tone(s,1900)*(1-u)**4*.6),ding:()=>syn(1,(t,u,s)=>(tone(s,1568)+.5*Math.sin(PI2*3136*t)+.25*Math.sin(PI2*4704*t))*Math.exp(-t*5)*.38),
 whoosh:()=>syn(.5,(t,u,s)=>low(s,nz(),.04+.3*Math.sin(u*3.14))*Math.sin(u*3.14)**2*1.5),zip:()=>syn(.28,(t,u,s)=>(tone(s,500+2600*u*u)*.35+low(s,nz(),.4)*.4)*Math.sin(u*3.14)),boing:()=>syn(.6,(t,u,s)=>tone(s,180+130*u+70*Math.sin(t*62)*(1-u))*(1-u)**1.5*.75),
 sting:()=>syn(.75,(t,u,s)=>[220,311,440,622].reduce((a,f)=>a+((t*f)%1*2-1),0)*.13*Math.exp(-t*4.5)),crunch:()=>syn(.24,(t,u,s)=>nz()*(Math.sin(t*170)>.1?1:.1)*(1-u)**1.5*.5),skid:()=>syn(.55,(t,u,s)=>(tone(s,980-360*u+60*Math.sin(t*90))*.22+low(s,nz(),.5)*.4)*Math.sin(u*3.14)**.6),
 slide:()=>syn(.6,(t,u,s)=>tone(s,320+620*u)*Math.sin(u*3.14)*.42),slam:()=>syn(.5,(t,u,s)=>(Math.sin(PI2*(90-50*u)*t)*1.2+low(s,nz(),.22)*2)*Math.exp(-t*11)),phew:()=>syn(.7,(t,u,s)=>low(s,nz(),.16-.1*u)*Math.sin(u*3.14)*1.1),
 riser:()=>syn(.95,(t,u,s)=>(tone(s,160+900*u*u)*.24+low(s,nz(),.05+.3*u)*.6)*u*u),tak:()=>syn(.6,(t,u,s)=>(nz()*Math.exp(-t*60)*1.1+Math.sin(PI2*(150-90*u)*t)*Math.exp(-t*10)*1.1)),hit:()=>SFX.tak(),catch:()=>syn(.16,(t,u,s)=>(low(s,nz(),.5)*1.2+Math.sin(PI2*240*t)*.5)*Math.exp(-t*30)),
 heart:()=>syn(.8,(t,u,s)=>Math.sin(PI2*55*t)*(Math.exp(-t*14)+(t>.24?Math.exp(-(t-.24)*14)*.8:0))*1.1),laugh:()=>syn(.8,(t,u,s)=>tone(s,420-120*u+60*Math.sin(t*50))*Math.max(0,Math.sin(t*50))*(1-u)*.4)};
function soundtrack(info,voice,music){const n=Math.ceil(info.total*SR),fx=new Float32Array(n),mu=new Float32Array(n),v=voice?pcm(voice):null;let a=fx;const add=(x,t,g)=>{const o=t*SR|0;for(let i=0;i<x.length&&o+i<n;i++)a[o+i]+=x[i]*g};
 for(const s of info.scenes)for(const[t,k,g=1]of s.sfx||[])if(SFX[k])add(SFX[k](),s.start+t,(v?.3:.55)*g);else console.log('unknown sound:',k,'- use one of',Object.keys(SFX).join(' '));
 a=mu;if(music=='dark'){const q=v?.3:.6,f=m=>440*2**((m-69)/12),bar=3.2,ch=[[33,45,52,60],[32,44,51,59],[29,41,53,60],[28,40,52,59]];for(let b=0;b*bar<info.total;b++){const c=ch[b%4];add(syn(bar+1.2,(t,u)=>(Math.sin(PI2*f(c[0])*t)+.7*Math.sin(PI2*f(c[1])*t*1.003)+.35*Math.sin(PI2*f(c[2])*t))*Math.sin(Math.min(1,u*3)*1.57)*Math.min(1,(1-u)*4)*.2*q),b*bar,1);for(const[k,d]of[[3,.4],[2,1.5]])add(syn(2,(t,u)=>(Math.sin(PI2*f(c[k]+12)*t)+.3*Math.sin(PI2*f(c[k]+24)*t))*Math.exp(-t*2.6)*.11*q),b*bar+d,1)}}
 else if(music!='off'){const beat=60/132,ch=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]],f=m=>440*2**((m-69)/12),pl=(m,d,g)=>syn(d,(t,u,s)=>(tone(s,f(m))+.4*Math.sin(PI2*2*f(m)*t))*Math.exp(-t*9)*g);
  for(let b=0;b*beat<info.total;b++){const c=ch[(b>>2)%4],q=v?.28:.6;add(pl(c[0]-(b%2?-12:0),.4,.2*q),b*beat,1);add(pl(c[1+b%3]+12,.3,.12*q),b*beat+beat/2,1);if(b%2)add(syn(.05,(t,u)=>nz()*(1-u)**4*.09*q),b*beat,1)}}
 // the narrator always stays on top: every voice is brought to one level, the music sits 24 dB under it and effects step back while somebody speaks
 a=new Float32Array(n);const B=2205,rm=(x,i)=>{let s=0,k=0;for(let j=i;j<Math.min(x.length,i+B);j++){s+=x[j]*x[j];k++}return Math.sqrt(s/(k||1))},top=(x,q)=>{const l=[];for(let i=0;i<x.length;i+=B)l.push(rm(x,i));const o=l.filter(y=>y>1e-4).sort((p,q)=>p-q);return o[Math.floor(o.length*q)]||1e-4};
 let gv=0,gm=1,ge=1,env=0,sv=0,sr=0;if(v){gv=.2/top(v,.8);gm=.2*.063/top(mu,.6);ge=1}
 const lv=v?loudness(v):null;for(let i=0;i<n;i++){const t=lv&&lv[i/1470|0]>.12?1:0;env+=(t-env)*(t?.004:.00008);const q=v&&i<v.length?v[i]*gv:0,r=mu[i]*gm+fx[i]*ge*(1-.5*env);if(t){sv+=q*q;sr+=r*r}a[i]=Math.tanh((q+r)*1.1)*Math.min(1,(n-i)/SR/.35)}
 if(v)console.log(`the voice is ${(10*Math.log10(sv/(sr+1e-12))).toFixed(0)} dB above music and effects`);return a}

(async()=>{
 if(cmd=='voice'){ // when is every script line and word spoken
  const {align,sounds,RATE}=require('./align.js'),L=fs.readFileSync(rest[0],'utf8').split(/\r?\n/).map(s=>s.replace(/\[[^\]]*\]|\([^)]*\)/g,' ').replace(/^\s*\d+[.)]\s+/,'').replace(/\s+/g,' ').trim()).filter(s=>/[\p{L}\p{N}]/u.test(s)),x=pcm(file,RATE),dur=x.length/RATE;
  if(dur>240){console.log('This recording is longer than 4 minutes: cut it into parts at a pause, with the matching part of the script, and make one film per part');process.exit(1)}
  const W=L.map(s=>s.split(' ').filter(w=>/[\p{L}\p{N}]/u.test(w))),R=align(x,W),T=L.map((text,i)=>{const w=R.filter(q=>q.l==i),n=w.reduce((a,q)=>a+sounds(q.w).length,0);return{i,start:i?+Math.max(0,w[0].a-.06).toFixed(2):0,end:+w[w.length-1].b.toFixed(2),text,words:w.map(q=>({w:q.w,t:+q.a.toFixed(2)})),n,pace:w.reduce((a,q)=>a+q.b-q.a,0)/n,fit:w.reduce((a,q)=>a+q.s*(q.b-q.a),0)/w.reduce((a,q)=>a+q.b-q.a,0)}}),mid=[...T].sort((a,b)=>a.pace-b.pace)[T.length>>1].pace;
  fs.writeFileSync('times.json',JSON.stringify(T,null,1));T.forEach((l,i)=>{const n=T[i+1]?T[i+1].start:dur,gap=n-l.end;console.log(`${i}  ${l.start.toFixed(2)}-${l.end.toFixed(2)}  ${l.text}`);if(l.fit<-1||(l.n>12&&l.pace>mid*1.5&&l.fit<-.55)||l.pace<mid*.5||gap>2.5)console.log(`   ^ not sure about line ${i}: the voice may be different from the script around here (${l.pace<mid*.8?'this line may not be spoken':'something extra is said or heard'})`)});console.log(`${L.length} lines, ${dur.toFixed(1)} s`);return}
 const story=fs.readFileSync(file,'utf8'),voice=opt('voice'),extra={};fs.mkdirSync(out,{recursive:true});
 if(voice){const v=pcm(voice);extra.loud=loudness(v);extra.total=v.length/SR+.4;const tf=[path.dirname(path.resolve(file))+'/times.json','times.json'].find(fs.existsSync);if(tf)extra.times=JSON.parse(fs.readFileSync(tf))}
 const g=await painter(story,extra);
 if(cmd=='info'){console.log(JSON.stringify(g.scenes.map(s=>[+s.start.toFixed(2),+s.dur.toFixed(2)])),g.total);g.close();return}
 if(cmd=='check'){const bad=new Set(),tall=H>W,known=Object.keys(SFX);if(tall&&g.total>90)bad.add(`film  ${g.total.toFixed(0)} s is long for a Short`);
  for(const[i,s]of g.scenes.entries()){const acts=new Set(),n=Math.max(8,Math.ceil(s.dur*5)),cnt={},hit=m=>cnt[m]=(cnt[m]||0)+1;let any=0;
   for(let k=0;k<n;k++){const l=await g.look(s.start+s.dur*(k+.5)/n),C=l.filter(x=>x.k=='char'),T=l.filter(x=>x.k=='word');if(C.length)any=1;acts.add(C.map(x=>x.name+x.pose+x.mood).join());
    for(const w of T){if(w.x-w.rx<.015||w.x+w.rx>.985)hit(`"${w.s}" is cut off at the side: smaller size or fewer letters`);if(w.y-w.ry<.02||w.y+w.ry>.98)hit(`"${w.s}" is cut off at the top or bottom`);if(tall&&w.y+w.ry>.86)hit(`"${w.s}" is under the app's own buttons: move it up`);if(w.px<.036&&tall)hit(`"${w.s}" is too small to read on a phone`);
     for(const q of C)if(Math.abs(w.x-q.x)<w.rx+q.rx*.55&&Math.abs(w.y-q.y)<w.ry+q.ry*.55)hit(`"${w.s}" covers the face of ${q.name}`)}
    for(const q of C)if(q.x<q.rx*.4||q.x>1-q.rx*.4||q.y<q.ry*.4||q.y>1-q.ry*.4)hit(`the face of ${q.name} is out of the picture`);
    for(let a=0;a<C.length;a++)for(let b=a+1;b<C.length;b++)if(Math.abs(C[a].x-C[b].x)<(C[a].rx+C[b].rx)*.5&&Math.abs(C[a].y-C[b].y)<(C[a].ry+C[b].ry)*.5)hit(`${C[a].name} and ${C[b].name} stand on top of each other`)}
   for(const m in cnt)if(cnt[m]/n>(/out of|on top/.test(m)?.34:.14))bad.add(`scene ${i}  ${m}`);
   if(any&&acts.size<2&&s.dur>1.6)bad.add(`scene ${i}  nobody changes pose or mood: add a reaction`);if(s.dur>4.5&&acts.size<3)bad.add(`scene ${i}  ${s.dur.toFixed(1)} s with little happening: cut it or add a beat`);if(!(s.sfx||[]).length)bad.add(`scene ${i}  no sound effect`);for(const[t,k]of s.sfx||[]){if(!known.includes(k))bad.add(`scene ${i}  unknown sound ${k}; use one of ${known.join(' ')}`);if(t>s.dur)bad.add(`scene ${i}  sound ${k} at ${t} comes after the scene ends`)}}
  g.close();console.log(bad.size?[...bad].join('\n'):'CLEAN: no mistakes found. Now look at the sheet yourself.');return}
 if(cmd=='still'){fs.writeFileSync(out+'/still.jpg',await g.jpg(+rest[0]));console.log(out+'/still.jpg');g.close();return}
 if(cmd=='sheet'){let k=0;for(const f of fs.readdirSync(out))if(/^_s\d+\.jpg$/.test(f))fs.unlinkSync(out+'/'+f);const only=opt('scene');for(const[i,s]of g.scenes.entries())if(only===undefined||+only==i)for(const p of only===undefined?[.18,.52,.9]:[.05,.2,.35,.5,.65,.8,.9,.97,1])fs.writeFileSync(`${out}/_s${k++}.jpg`,await g.jpg(s.start+s.dur*Math.min(p,.999)));
  g.close();const cols=H>W?6:3;sh(['-i',out+'/_s%d.jpg','-vf',`scale=${H>W?300:560}:-2,tile=${cols}x${Math.ceil(k/cols)}:padding=6`,'-frames:v','1','-update','1',out+'/sheet.jpg']);for(let i=0;i<k;i++)fs.unlinkSync(`${out}/_s${i}.jpg`);console.log(out+'/sheet.jpg');return}
 // several helpers draw different pieces at the same time, as many as this computer can carry
 const part=opt('part');if(!part&&cmd=='render'){const K=Math.max(1,Math.min(6,+opt('jobs',Math.min(os.cpus().length>4?os.cpus().length>>1:os.cpus().length,Math.floor(os.freemem()/6e8)))));if(K>1)await Promise.all(Array.from({length:K},(_,k)=>new Promise(ok=>cp.spawn(process.execPath,[__filename,...process.argv.slice(2),'--part',k+'/'+K],{stdio:'ignore'}).on('close',ok).on('error',ok))))}
 const [pk,pn]=(part||'0/1').split('/').map(Number);let num=0;
 // render: each scene is one piece, kept on disk, so a stopped render goes on where it was
 const budget=+opt('budget',80),parts=[];let late=0;
 for(const[i,s]of g.scenes.entries()){const a=Math.round(s.start*FPS),b=Math.round((s.start+s.dur)*FPS),key=crypto.createHash('md5').update(engine+story+JSON.stringify([W,H,a,b,voice?fs.statSync(voice).size:0])).digest('hex').slice(0,8);
  const chunk=90;for(let f0=a,j=0;f0<b;f0+=chunk,j++){const f1=Math.min(b,f0+chunk),p=`${out}/p${String(i).padStart(3,'0')}_${j}_${key}.mp4`;parts.push(p);if(num++%pn!=pk||fs.existsSync(p))continue;if(process.uptime()>budget){late++;continue}
   const ff=cp.spawn('ffmpeg',['-v','error','-y',...(g.raw?['-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H]:['-f','image2pipe','-c:v','mjpeg']),'-r',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-f','mp4',p+'.tmp'],{stdio:['pipe','inherit','inherit']}),done=new Promise((r,x)=>ff.on('close',c=>c?x(Error('ffmpeg '+c)):r()));
   for(let f=f0;f<f1;f++)if(!ff.stdin.write(await g.frame(f/FPS)))await new Promise(r=>ff.stdin.once('drain',r));ff.stdin.end();await done;fs.renameSync(p+'.tmp',p)}}
 g.close();if(part)return;if(late){console.log(`CONTINUE: ${parts.length-late} of ${parts.length} pieces are ready, run the same command again`);return}
 const a=soundtrack(g,voice,opt('music'));fs.writeFileSync(out+'/sound.f32',Buffer.from(a.buffer));fs.writeFileSync(out+'/list.txt',parts.map(p=>`file '${path.basename(p)}'`).join('\n'));
 // levels first to a plain file, then joined. The default AAC coder can hang on a mono track with silence, so: stereo, fast coder
 sh(['-f','f32le','-ar',SR,'-ac','1','-i',out+'/sound.f32','-af','loudnorm=I=-14:TP=-2:LRA=11','-ar','48000','-c:a','pcm_s16le',out+'/sound.wav']);
 sh(['-f','concat','-safe','0','-i',out+'/list.txt','-i',out+'/sound.wav','-map','0:v','-map','1:a','-c:v','copy','-ac','2','-c:a','aac','-aac_coder','fast','-b:a','192k','-t',String(g.total),'-movflags','+faststart',out+'/film.mp4']);fs.unlinkSync(out+'/sound.wav');
 fs.unlinkSync(out+'/sound.f32');console.log(`DONE ${out}/film.mp4  ${g.total.toFixed(1)} s`)
})().catch(e=>{console.error(e.stack||e);process.exit(1)});
