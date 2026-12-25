// node test.mjs [runs] [1280x720] [weak|mid|good]  Rule checks, then a bot plays at three skill levels.
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert';
const src=fs.readFileSync(new URL('./docs/index.html',import.meta.url),'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const stub=()=>{const f=function(){};return new Proxy(f,{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?undefined:k in t&&k!=='name'&&k!=='length'?t[k]:(t[k]=k==='length'?0:stub()),set:(t,k,v)=>(t[k]=v,true),apply:()=>stub(),construct:()=>stub()})};
export function game(w=1280,h=720){
  const ls={},c={document:stub(),localStorage:{getItem:k=>ls[k]??null,setItem:(k,v)=>ls[k]=v},matchMedia:()=>({matches:true,addEventListener(){}}),innerWidth:w,innerHeight:h,devicePixelRatio:1,requestAnimationFrame(){},addEventListener(){},setTimeout(){},clearTimeout(){},performance,Math,JSON,console,Path2D:stub(),OffscreenCanvas:stub(),location:{hash:'',href:'https://x.test/'}};
  c.window=c.globalThis=c;c.document.hidden=false;vm.createContext(c);vm.runInContext(src,c);c.run=s=>vm.runInContext(s,c);c.run('newRun()');return c}
const BOT=`(function(skill,seconds){let i=0;const [speed,react,err]=skill;let wait=0,path=null,log=[];hint=false;
 for(;i<seconds*60;i++){
  if(mode==='over')break;
  if(mode==='pick'){log.push(slices);if(wave>=25)break;let can=Object.keys(UP).filter(k=>up[k]<UP[k].max&&(k!=='slice'||slices<SLICES));let ch=[];while(ch.length<3&&can.length)ch.push(can.splice(Math.random()*can.length|0,1)[0]);if(slices<=3&&!ch.includes('slice'))ch[2]='slice';
   const k=ch.includes('slice')&&slices<=4?'slice':pick(ch.filter(k=>k!=='slice'))||ch[0];up[k]++;if(k==='slice'){up.slice=0;slices=Math.min(SLICES,slices+2)}mode='play';path=null;drawing=false;nextWave()}
  if(!path&&(wait-=1/60)<=0){const on=slimes.filter(s=>!s.dead&&s.x>0&&s.x<W&&s.y>0&&s.y<H);let b=null,bs=0;
   for(const a of on)for(const R of [55,90,130]){if(R*6.7>icing*maxLen())continue;let v=0;for(const s of on){const d=Math.hypot(s.x-a.x,s.y-15-a.y+15);if(d<R-s.r*.5)v+=1+1.5*Math.max(0,1-Math.hypot(s.x-cx,s.y-cy)/320)}v=v*v/R**.5;if(v>bs)bs=v,b={x:a.x,y:a.y-15,R}}
   if(b){const ex=rnd(err,-err),ey=rnd(err,-err);path=[];for(let j=0;j<=34;j++){const t=j/34*6.6;path.push({x:b.x+ex+Math.cos(t)*b.R,y:b.y+ey+Math.sin(t)*b.R})}trail=[path[0]];drawing=true;path.at=0}}
  if(path){path.at+=speed/60/(Math.hypot(path[1].x-path[0].x,path[1].y-path[0].y)||9);while(path.length&&path.i!==34&&(path.i??0)<path.at&&drawing){path.i=(path.i??0)+1;const p=path[Math.min(34,path.i)];lineTo(p.x,p.y)}
   if(!drawing||path.i>=34){if(drawing)lift();path=null;wait=react}}
  step(1/60);fx(1/60)}
 return {min:i/3600,mode,wave,score,slices,earned:earned+bank,log}})`;
if(process.argv[1]&&import.meta.url.endsWith('test.mjs')){
  let c=game();
  // one closed ring pops what is inside, and nothing outside
  c.run(`slimes=[];queue=[{t:99}];spawn('blob',300,200,{});spawn('blob',330,210,{});spawn('blob',900,600,{});slimes.forEach(s=>{s.t=1});drawing=true;trail=[{x:400,y:190}];for(let j=1;j<=40&&drawing;j++)lineTo(315+85*Math.cos(j/6),190+85*Math.sin(j/6))`);
  assert.equal(c.run('slimes.filter(s=>!s.dead).length'),1);assert.equal(c.run('score'),40);
  // left alone, the cake is lost
  c=game();c.run(`for(let i=0;i<60*600&&mode!=='over';i++){step(1/60);if(mode==='pick'){mode='play';nextWave()}}`);assert.equal(c.run('mode'),'over');assert.equal(c.run('slices'),0);
  // a dare link brings the same waves, the same start and the score to beat; a bad link is ignored
  c=game();c.run("perm={bag:2,candle:1};newRun();score=1240");const h=c.run('dareLink()').slice('https://x.test/'.length),waves=g=>g.run('wave=0;JSON.stringify([1,2,3,4,5].map(()=>{nextWave();return queue}))'),d=game();
  d.run(`dare=readDare('${h}');newRun()`);assert.equal(d.run('dare.score'),1240);assert.equal(d.run('up.bag+up.candle'),3);assert.equal(waves(d),waves(c));assert.notEqual(waves(game()),waves(c));
  for(const x of['','#beat=1','#beat=1.2.9999','#beat=1.2.0000<b>'])assert.equal(d.run(`readDare('${x}')`),null);
  // floating words never touch the score or each other
  c=game();assert.equal(c.run(`let bad=0;for(let n=0;n<300;n++){floats=[];banner=n%2?2:0;const top=n%2?bannerY()+69:87;for(let k=0;k<5;k++)float({t:['+10','7 slimes! +490','2 slices left','Spike cut the line'][k%4],x:rnd(W),y:rnd(H),h:20+k*8,c:'#fff',l:1.2});
   for(let q=0;q<66;q++){fx(1/60);for(const a of floats){if(a.y-a.h/2<top||a.y+a.h/2>H||a.x-a.w/2<0||a.x+a.w/2>W)bad++;for(const b of floats)if(a!==b&&Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)*.74)bad++}}}bad`),0);
  const n=+process.argv[2]||20,size=process.argv[3]?.split('x').map(Number)||[1280,720],med=a=>a.sort((x,y)=>x-y)[a.length>>1];
  for(const [name,sk] of [['weak',[700,.7,60]],['mid',[1200,.45,40]],['good',[1900,.25,20]]].filter(x=>!process.argv[4]||x[0]===process.argv[4])){const r=[];for(let i=0;i<n;i++){const g=game(...size);r.push(g.run(BOT)(sk,1500))}
    console.log(name,'median wave',med(r.map(x=>x.wave)),'range',Math.min(...r.map(x=>x.wave))+'-'+Math.max(...r.map(x=>x.wave)),'minutes',med(r.map(x=>x.min)).toFixed(1),'score',med(r.map(x=>x.score)),'sprinkles',med(r.map(x=>x.earned)),'reached 15:',r.filter(x=>x.wave>=15).length+'/'+n)}
}
