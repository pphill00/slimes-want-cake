// Covers and a gameplay film with the game's own sound, taken from the game itself. node clip.mjs [covers|film|all]
import{spawn,spawnSync}from'node:child_process';import{mkdtempSync,mkdirSync,writeFileSync,rmSync}from'node:fs';
import{tmpdir}from'node:os';import{join,dirname}from'node:path';import{fileURLToPath,pathToFileURL}from'node:url';
const here=dirname(fileURLToPath(import.meta.url)),out=join(here,'docs/media'),tmp=mkdtempSync(join(tmpdir(),'swc-')),what=process.argv[2]||'all',FPS=30;
mkdirSync(out,{recursive:true});
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=9471','--user-data-dir='+join(tmp,'p'),'--hide-scrollbars','--window-size=1280,900',pathToFileURL(join(here,'docs/index.html')).href],{stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ff=(...a)=>{const r=spawnSync('ffmpeg',['-v','error','-y',...a],{stdio:'inherit'});if(r.status)throw Error('ffmpeg failed')};
let ws;
try{
  let page;for(let i=0;i<50&&!page;i++){await wait(200);try{page=(await(await fetch('http://127.0.0.1:9471/json')).json()).find(p=>p.type==='page')}catch{}}
  ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const cdp=(method,params={})=>new Promise((ok,no)=>{const n=++id,f=e=>{const m=JSON.parse(e.data);if(m.id!==n)return;ws.removeEventListener('message',f);m.error||m.result.exceptionDetails?no(Error(JSON.stringify(m.error||m.result.exceptionDetails.exception))):ok(m.result)};ws.addEventListener('message',f);ws.send(JSON.stringify({id:n,method,params}))});
  const js=async e=>(await cdp('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true})).result.value;
  const shot=async(file,o)=>writeFileSync(file,Buffer.from((await cdp('Page.captureScreenshot',o)).data,'base64'));
  const size=async(w,h,d)=>{await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:d,mobile:false});await wait(400)};
  for(let i=0;!await js("document.readyState==='complete'&&typeof newRun==='function'");i++){if(i>100)throw Error('game page did not load');await wait(100)}
  await js(`window.requestAnimationFrame=()=>0;addEventListener('resize',e=>e.stopImmediatePropagation(),true);{let n=7;Math.random=()=>{n=n*16807%2147483647;return n/2147483647}}
  var film=document.createElement('style');film.textContent='body.cover>*:not(canvas){visibility:hidden!important}html.bare,html.bare body{background:none}html.bare #c{visibility:hidden}';document.head.append(film);
  // the cover: k = zoom, lines = title rows, place = where the title and the cake sit
  function cover(o){document.body.classList.add('cover');const px=cv.width,py=cv.height;mode='cover';time=50;S=px/o.w;W=o.w;H=py/S;cx=o.cx;cy=o.cy;shake=0;
    slimes=[];puddles=[];rings=[];bits=[];floats=[];trail=[];slices=8;paintGround();paintCake();
    for(const[k,x,y,ph]of o.s)spawn(k,cx+x,cy+y,{born:40,ph});
    const[x,y,R]=o.ring;for(let i=0;i<=31;i++)trail.push({x:cx+x+Math.cos(2.2+i/36*6.28)*R,y:cy+y+Math.sin(2.2+i/36*6.28)*R*.82});
    draw();const e=trail.at(-1);bagAt(e.x,e.y,.7);
    for(const[t,x,y,w]of o.t)text(t,x,y,w*6/lay(t)[1],'#fff')}
  var bot={path:null,wait:0};
  function play(){const speed=1500,on=slimes.filter(s=>!s.dead&&s.x>0&&s.x<W&&s.y>0&&s.y<H);
    if(mode==='pick'){if((bot.pick=(bot.pick||0)+1/60)<2){fx(1/60);return}bot.pick=0;up.bag++;closePanel();mode='play';snd.pick();nextWave()}
    bot.wait-=1/60;
    if(!bot.path&&bot.wait<=0&&icing>.55){let best=1.5;for(const a of on)for(const R of[70,95,130]){if(R*6.7>icing*maxLen())continue;const b={x:a.x,y:a.y-15,R};if(b.x-R<20||b.x+R>W-20||b.y-R<70||b.y+R>H-60)continue;let v=0;for(const s of on)if(Math.hypot(s.x-b.x,s.y-15-b.y)<R-12)v+=1+1.5*Math.max(0,1-Math.hypot(s.x-cx,s.y-cy)/320);v=v*v/R**.5;if(v>best*.12){best=v/.12;bot.path=Array.from({length:35},(_,j)=>({x:b.x+Math.cos(j/34*6.6)*R,y:b.y+Math.sin(j/34*6.6)*R}));bot.path.at=0;bot.path.i=0;bot.path.R=R}}
      if(bot.path){trail=[bot.path[0]];drawing=true}}
    const p=bot.path;if(p){p.at+=speed/60/(p.R*6.6/34);while(p.i<p.at&&p.i<34&&drawing){p.i++;lineTo(p[p.i].x,p[p.i].y);ptr={...ptr,x:p[p.i].x,y:p[p.i].y,seen:true,mouse:true}}
      if(!drawing||p.i>=34){if(drawing)lift();bot.path=null;bot.wait=.3}}
    step(1/60);fx(1/60)}
  // sound: the game plays into an offline recorder whose clock is the film's clock
  var filmT=0;function record(secs){const o=new OfflineAudioContext(1,44100*secs,44100);Object.defineProperty(o,'currentTime',{get:()=>filmT});Object.defineProperty(o,'state',{get:()=>'running'});wire(o)}
  function tick(f){filmT=f/${FPS};if(mode==='title'){titleStep(1/60);titleStep(1/60)}else if(mode!=='cover'){play();play();hud()}if(mode!=='cover')music();hiss.gain.setTargetAtTime(drawing&&mode==='play'?.05:0,filmT,.04);if(mode!=='cover')draw()}
  // a frame is the canvas plus a see-through picture of the page's text and menus, taken again only when they change:
  // a full screenshot takes over a second
  var over=new Image,mix=document.createElement("canvas"),seenKey;
  function changed(){const k=[document.body,$('hud'),$('panel')].map(e=>e.className+(e===document.body?'':e.innerHTML)).join();return k!==seenKey&&(seenKey=k,true)}
  function frame(){mix.width=cv.width;mix.height=cv.height;const o=mix.getContext('2d');o.drawImage(cv,0,0);o.drawImage(over,0,0,mix.width,mix.height);return mix.toDataURL('image/jpeg',.95).slice(23)}
  function jump(w,pts,ups){const a=AC;AC=null;closePanel();trail=[];puddles=[];rings=[];bits=[];floats=[];slimes=[];drawing=false;bot.path=null;slices=8;paintCake();Object.assign(up,ups);wave=w-1;score=pts;mode='play';nextWave();for(let i=0;i<150;i++)play();AC=a;rest(.05)}
  async function wav(){const d=(await AC.startRendering()).getChannelData(0),b=new Uint8Array(new Float32Array(d).buffer);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)}`);
  await cdp('Page.captureScreenshot',{}); // uses up the game's last queued frame, which would draw over the first cover
  const ring=[-150,96,72];
  const wide={w:960,cx:655,cy:330,s:[['king',62,-98,1],['blob',-178,122,0],['dart',-128,96,1],['blob',-122,142,2],['hat',150,88,1],['spike',-190,-60,2],['blob',205,-20,0],['fizz',92,150,2],['dart',222,150,0]],ring:[-145,112,84],t:[['Slimes',250,110,410],['Want',205,235,315],['Cake',205,360,315]]};
  const tallS=[['king',52,-98,1],['blob',-128,142,0],['dart',-78,116,1],['blob',-70,164,2],['hat',150,92,1],['spike',-168,-38,2],['fizz',88,152,2]],tall={w:540,cx:270,cy:580,s:[...tallS,['blob',150,184,0],['dart',22,190,1]],ring:[-94,132,84],t:[['Slimes',270,74,425],['Want Cake',270,192,470]]};
  const square={w:760,cx:380,cy:532,s:tallS,ring:[-94,132,84],t:[['Slimes',380,58,320],['Want Cake',380,152,460]]};
  const covers=[['cover-1920x1080',1920,1080,wide],['cover-800x1200',800,1200,tall],['cover-800x800',800,800,square]];
  if(what==='all'||what==='covers')for(const[n,w,h,o]of covers){await size(w,h,1);await js(`resize();cover(${JSON.stringify(o)})`);await shot(join(out,n+'.png'),{format:'png'})}
  if(what==='all'||what==='film'){
    const SECS=58;await size(1280,720,1.5);await js(`document.body.classList.remove('cover');resize();title();record(${SECS})`);let f=0,shots=0;const t0=Date.now();
    await cdp('Emulation.setDefaultBackgroundColorOverride',{color:{r:0,g:0,b:0,a:0}});
    const menus=async()=>{shots++;await js("document.documentElement.classList.add('bare')");const d=(await cdp('Page.captureScreenshot',{format:'png'})).data;await js(`document.documentElement.classList.remove('bare');over.src='data:image/png;base64,${d}';over.decode()`)};
    const film=async(secs,until='false')=>{for(const end=f+secs*FPS;f<end;){if(await js(`tick(${f});changed()`))await menus();writeFileSync(join(tmp,String(f++).padStart(4,'0')+'.jpg'),Buffer.from(await js('frame()'),'base64'));if(await js(until))break}};
    await film(3);await js("closePanel();newRun();hint=false");await film(5);
    await js("jump(3,900,{bag:2,pump:1})");await film(10);
    await js("jump(5,2350,{bag:3,pump:2,wide:1,candy:1})");await film(26,"wave===5&&mode==='pick'");await film(9);
    console.log(await js('JSON.stringify({wave,score,slices,mode})'),f/FPS+' s film,',shots+' screenshots,',Math.round((Date.now()-t0)/f)+' ms a frame');
    await js(`resize();snd.win();closePanel();cover(${JSON.stringify(wide)})`);await film(3);
    writeFileSync(join(tmp,'s.f32'),Buffer.from((await cdp('Runtime.evaluate',{expression:'wav()',awaitPromise:true,returnByValue:true})).result.value,'base64'));
    ff('-framerate',FPS+'','-i',join(tmp,'%04d.jpg'),'-f','f32le','-ar','44100','-ac','1','-i',join(tmp,'s.f32'),'-shortest','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',join(out,'gameplay.mp4'))}
}finally{ws?.close();chrome.kill();await wait(800);rmSync(tmp,{recursive:true,force:true,maxRetries:5})}
