// Same deterministic rules as the game. Ignore client-provided scores.
export function verify(k,stage,data,elapsed,standard=false){
const {ticket,events,shown,duration}=data
let l=Math.min(stage,5);const S={ranked:true,variant:0},current=()=>({length:stage})
const $=()=>({style:{},getBoundingClientRect:()=>({width:1200})}),devicePixelRatio=1,measuring=false,A='',B='',tau=Math.PI*2
let b,state,rng,live=true,time=0,reason=''
const now=()=>time,position=({x,y})=>({x,y}),draw=()=>{}
function finish(msg=''){live=false;reason=msg}
const width=1200,height=540,origin={x:600,y:270},dist=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y)
const num=x=>String(x).padStart(2,'0'),fmt=t=>(t/1000).toFixed(2)+'s',pct=(a,b)=>b?Math.round(100*a/b)+'%':'—'
const median=a=>{a=[...a].sort((x,y)=>x-y);return a.length?(a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2:0}
function roll(){return Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,'0')}
function random(key){let s=314159;for(let z of key)s=Math.imul(s^z.charCodeAt(0),16777619);return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296}}
const names=['换位','反应','记忆','追击','分屏','拖动','抑制','搜索']
const tone=[B,B,B,B,B,B,B,B],starts=[1,2,4,2,4,1,2,3]
const laneWidths=[34,28,22,17,12,8]
const scales=[
 ['移位 35%','移位 55%','移位 75%','重排两次','重排三次','重排四次'],
 [800,700,625,550,475,400].map(x=>x+' ms'),
 [64,100,150,200,256,320].map(x=>x+' 点'),
 ['慢速','匀速','缓加速','绕圈','变向','闪隐'],
 ['8 个绿靶','10 个绿靶','12 个绿靶','14 个绿靶','16 个绿靶','18 个绿靶'],
 laneWidths.map(x=>'通道宽 '+x),
 ['禁击','反向','换色','多次反向','多次换色','混合突变'],
 [72,98,128,162,242,338].map(x=>x+' 个圆环')]
const variants=['原位点击']
const clamp=(x,a,z)=>Math.max(a,Math.min(z,x)),sum=a=>a.reduce((x,y)=>x+y,0)
const rnd=n=>Math.floor(rng()*n), pick=a=>a[rnd(a.length)],copy=a=>JSON.parse(JSON.stringify(a))
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function grid(nx,ny,x=0,y=0,w=1200,h=540){return Array.from({length:nx*ny},(_,i)=>({x:x+(i%nx+.5)*w/nx,y:y+(Math.floor(i/nx)+.5)*h/ny}))}
function pool(n){let a=[];while(a.length<n){let p={x:36+rnd(1128),y:38+rnd(464)};if(a.every(q=>dist(p,q)>67))a.push(p)}return a}
const memoryN=j=>[64,100,150,200,256,320][j]
const speed=round=>1.12**Math.max(0,round-6)
function setup(){
 const round=current().length+1
 rng=random((S.ranked?ticket:crypto.randomUUID())+'/'+k+'/'+l+'/'+round)
 b={speed:S.ranked?speed(round):1,network:[],latencyStart:measuring&&lastSample&&Date.now()-lastSample.at<9000?lastSample:null,k,l,round,variant:S.variant,setting:scales[k][l],events:[],moves:[],changes:[],w:$('field').getBoundingClientRect().width,dpr:devicePixelRatio,limit:Number.MAX_SAFE_INTEGER}
 state={hit:[],miss:0,ok:0}
 let s=state
 if(k===0){b.flipAt=l<3?[10]:Array.from({length:4},(_,i)=>3+rnd(4)+i*6);s.p=pool(30);s.old=[];s.switches=[]}
 if(k===1){b.window=parseInt(b.setting);s.i=0;s.next=1000+rnd(800);s.p=null;}
 if(k===2){
 b.radius=15;let n=memoryN(l);b.p=shuffle(grid(30,14,16,0,1120,540)).slice(0,n).map(p=>({x:p.x+rnd(7)-3,y:p.y+rnd(7)-3}))
 b.go=6000;
 b.targets=b.p
 }
 if(k===3){b.radius=[40,37,34,32,30,28][l];s.tries=0;s.i=0;newMotion(0)}
 if(k===4){
 b.sprint=true;b.quota=[8,10,12,14,16,18][l];
 b.alarms=Array.from({length:b.quota/2},()=>({j:rnd(3)}))
 b.seq=Array.from({length:l>=2?l+1:0},()=>rnd(4))
 s.alarms=[];s.mem=[];s.charge=5;s.dot={x:260,y:130,t:0}
 }
 if(k===5){$('field').style.cursor='crosshair';b.half=laneWidths[l]/(2*Math.sqrt(b.speed));b.setting="通道宽 "+Number((2*b.half).toFixed(2));b.uniform=true;b.winding=true;b.offset=rng()*6;s.down=false;s.far=0}
 if(k===6){b.beat=[1100,950,800,680,550,440][l];b.limit=b.beat*16;b.steps=[];let dir=1,pos=rnd(10),color=0
 let flip=3+rnd(4)
 for(let i=0;i<16;i++){
 let change=i===flip||(l>=3&&i>flip&&(i-flip)%(l>=4?2:3)===0)
 if(change){if(l===1||l===3||l===5)dir*=-1;if(l===2||l>=4)color=1-color}
 pos=(pos+dir+10)%10
 b.steps.push({pos,color,decoy:l<2?5:1+rnd(9),stop:i>=4&&((l===0&&i===flip)||i===flip+2||i===14),change})
 }s.answers={}
 }
 if(k===7){
 let rows=[6,7,8,9,11,13][l],ids=shuffle(Array.from({length:2*rows*rows},(_,i)=>i))
 b.rows=rows;b.need=9+3*l
 b.grid=grid(rows*2,rows,12,6,1176,528).map((p,i)=>({...p,v:ids[i]<b.need?0:1+rnd(7),col:B}))
 }
 record(0)
}
function record(t){}
function newMotion(t){
 state.obj={steady:true,fast:true,tuned:true,x:110+rnd(970),y:100+rnd(340),a:rng()*tau,t}
}
function motion(a,j,t){
 let u=(t-a.t)/1000,d=([105,90,170,240,260,260][j]*u)+(j===1?90*u*u:0)
 const bounce=(v,w)=>w-Math.abs((v%(2*w)+2*w)%(2*w)-w)
 if(a.tuned)d=[105,90,90,170,260,260][j]*u+([0,32,90,0,0,0][j])*u*u
 if(a.steady){
  let x=a.x,y=a.y
  if(j===3)return{x:clamp(x,210,990)+135*Math.cos(a.a+u*1.06),y:clamp(y,195,345)+135*Math.sin(a.a+u*1.06)}
  if(j>=4){
   for(let n=0;n*.95<u;n++){
    let angle=a.a+1.6*Math.sin(n*71+a.x),len=(j===4?155:180)*Math.min(.95,u-n*.95)
    x+=Math.cos(angle)*len;y+=Math.sin(angle)*len
   }
  }else{
   let acc=Math.min(u,1.5),d=j===2?90*u+20*acc*acc+60*(u-acc):[60,85][j]*u
   x+=d*Math.cos(a.a);y+=d*Math.sin(a.a)
  }
  return{x:50+bounce(x-50,1100),y:50+bounce(y-50,440)}
 }
 if(a.fast){
 d=[155,135,145,0,330,390][j]*u+[0,60,120,0,0,0][j]*u*u
 if(j===3)return{x:clamp(a.x,215,985)+176*Math.cos(a.a+u*2.4),y:clamp(a.y,210,330)+176*Math.sin(a.a+u*2.4)}
 if(j>=4){
  let x=a.x,y=a.y,span=j===4?.48:.38
  for(let n=0;n*span<u;n++){
   let v=a.a+2.8*Math.sin(n*71+a.x),len=(j===4?345:400)*Math.min(span,u-n*span)
   x+=len*Math.cos(v);y+=len*Math.sin(v)
  }
  return{x:32+bounce(x-32,1136),y:32+bounce(y-32,476)}
 }
}
 if(j===(a.tuned?3:2))return{x:clamp(a.x,210,990)+150*Math.cos(a.a+u*1.75),y:clamp(a.y,195,345)+150*Math.sin(a.a+u*1.75)}
 let x=a.x,y=a.y
 if(j===4){for(let i=0;i*.6<u;i++){let f=a.a+3*Math.sin(i*71+a.x);x+=Math.cos(f)*260*Math.min(.6,u-i*.6);y+=Math.sin(f)*260*Math.min(.6,u-i*.6)}}
 else{x+=Math.cos(a.a)*d;y+=Math.sin(a.a)*d}
 return{x:32+bounce(x-32,1136),y:32+bounce(y-32,476)}
}
const curve=(r,x)=>r.winding?270+106*Math.sin(x*.012+r.offset)+62*Math.cos(x*(.022+.001*r.l))+34*Math.sin(x*(.033+.002*r.l)+r.offset)+18*Math.sin(.052*x):270+126*Math.sin(x*.009+r.offset)+52*Math.cos(x*.017)
// Shared polyline for rendering and hit testing. Keep it out of exported replays.
const tracks=new WeakMap()
function track(r){
 if(!tracks.has(r))tracks.set(r,Array.from({length:1081},(_,i)=>curve(r,i+60)))
 return tracks.get(r)
}
function insideLane(r,x,y){
 const ys=track(r),h=r.half
 if((x-60)**2+(y-ys[0])**2<=22**2||(x-1140)**2+(y-ys[1080])**2<=12**2)return true
 // Project onto nearby line segments, including the round joins and caps.
 const end=Math.min(1079,Math.floor(x+h-60))
 for(let i=Math.max(0,Math.ceil(x-h-61));i<=end;i++){
  const dx=x-60-i,dy=y-ys[i],slope=ys[i+1]-ys[i]
  const u=clamp((dx+dy*slope)/(1+slope*slope),0,1)
  if((dx-u)**2+(dy-u*slope)**2<=h*h)return true
 }
 return false
}
function visibleTarget(obj,j,t){return j!==5||(t-obj.t)%1100<690}
function green(s,t){
 if(s.dot.t==null)return s.dot
 let u=(t-s.dot.t)/1000
 return {x:s.dot.x+43*Math.sin(1.45*u),y:s.dot.y+24*Math.sin(1.8*u)}
}
function lamp(i){return{x:740+i*166,y:140}}
function gate(i){return{x:600+420*Math.sin(i*tau/10),y:295-185*Math.cos(i*tau/10)}}
function sym(i){return{x:710+i*126,y:430}}
function gauge(s,t,j){return Math.max(0,1-(t-s.last)/(j>=4?3000:4500))}
function reaction(t){
 state.i++;state.p=null;state.next=t+275+rnd(450);record(t)
 if(state.i===12)finish()
}
function update(t,show=true){
 if(k===6&&t>=b.limit){finish();return}
 if(k===1){
 if(show&&!state.p&&t>=state.next){state.expired=null;state.p=pool(1)[0];state.shown=t;record(t)}
 else if(state.p&&t-state.shown>=b.window){state.expired={...state.p,stamp:state.shown};b.events.push({t,result:'超时',elapsed:t-state.shown});state.miss++;reaction(t)}
 }
}
function input(e,type,display){
 let t=now();update(t,false);if(!live)return
 let p=position(e),s=state,ev={t,...p,type},ok=false,done=false,reason=''
 const at=display==null?t:clamp(display,Math.max(0,t-100*b.speed),t)
 if([2,3,4,6].includes(k))ev.display=at
 const near=(a,r)=>dist(p,a)<=r
 if(k===0){
 let id=s.p.findIndex((x,i)=>!s.hit.includes(i)&&near(x,21))
 ok=id>=0
 if(ok){
 s.hit.push(id);let a=s.switches.at(-1);if(a&&a.recovery==null)a.recovery=t-a.t
 if(b.flipAt.slice(0,Math.max(1,l-1)).includes(s.hit.length)){
 let ids=shuffle(s.p.map((_,i)=>i).filter(i=>!s.hit.includes(i))).slice(0,Math.ceil((30-s.hit.length)*([.35,.55,.75][l]||1)))
 s.old=ids.map(i=>s.p[i])
 for(let i of ids){let q;do{q=pool(1)[0]}while(s.p.some(x=>dist(q,x)<59)||s.old.some(x=>dist(q,x)<46));s.p[i]=q}
 s.switches.push({t,ids});ev.shift=ids.length
 }
 }else ev.stale=s.old.some(x=>near(x,21))
 done=s.hit.length===30
 }
 if(k===1){
 if(!s.p&&s.expired&&near(s.expired,24)){ev.result='迟到';ev.elapsed=t-s.expired.stamp;s.expired=null;b.events.push(ev);record(t);return}
 if(!s.p){ev.result='抢点';s.early=(s.early||0)+1;b.events.push(ev);record(t);return}
 ok=near(s.p,24);ev.elapsed=t-s.shown;ev.target=s.p
 }
 if(k===2){
 if(at<b.go)return
 let id=b.targets.findIndex((q,i)=>!s.hit.includes(i)&&near(q,15))
 if(id>=0){s.hit.push(id);ok=true}
 done=s.ok+s.miss+1===b.p.length
 }
 if(k===3){
 if(!visibleTarget(s.obj,l,at))return
 let q=motion(s.obj,l,at),n=motion(s.obj,l,at+10)
 ev.target=q;ev.lead=Math.round(((p.x-q.x)*(n.x-q.x)+(p.y-q.y)*(n.y-q.y))/(dist(n,q)||1))
 ok=near(q,b.radius);s.tries++;ev.attempt=s.tries;ev.distance=Math.round(dist(p,q))
 s.mark={...p,t,ok}
 if(ok||s.tries===2){s.tries=0;s.i++;done=s.i===12;if(!done)newMotion(t)}
 }
 if(k===4){
 const n=s.alarms.length,alarm=s.ok>=2*n+2,recall=n===b.alarms.length
 if(recall){
  const i=[0,1,2,3].find(i=>near(sym(i),44))
  if(i!=null){s.mem.push(i);ev.result='符号 '+(i+1);done=s.mem.length===b.seq.length}
 }else if(alarm&&near(lamp(b.alarms[n].j),46)){
  s.alarms.push(n);ev.result='解除';done=s.alarms.length===b.alarms.length&&!b.seq.length
 }else if(l&&p.x>=62&&p.x<=538&&p.y>=301&&p.y<=472&&s.charge<5){
  s.charge=5;ev.result='补能'
 }else if(!alarm&&(!l||s.charge>0)&&near(green(s,at),26)){
  const old=s.dot
  do{s.dot={x:88+rnd(424),y:92+rnd(105),t}}while(dist(s.dot,old)<90)
  s.ok++;if(l)s.charge--;ev.result='绿靶'
 }
 if(!ev.result){s.miss++;ev.result='空击'}
 }
 if(k===5){
 if(type==='down'){if(!near({x:60,y:curve(b,60)},22))return;s.down=true;s.last=p}
 let a=s.last,n=Math.ceil(dist(a,p))||1
 for(let i=1;i<=n;i++){let x=a.x+(p.x-a.x)*i/n,y=a.y+(p.y-a.y)*i/n
 if(!insideLane(b,x,y)){reason='出界';break}}
 if(!reason)s.far=Math.max(s.far,p.x);s.last=p
 done=!!reason||near({x:1140,y:curve(b,1140)},12)
 if(!done&&type==='up'){reason='松手';done=true}
 ev.result=reason||'轨迹';if(done&&!reason){s.ok=1;s.far=1140}
 }
 if(k===6){
 let j=Math.floor(at/b.beat),a=b.steps[j];ev.beat=j
 ok=!a.stop&&near(gate(a.pos),35)&&s.answers[j]===undefined
 if(s.answers[j]===true)s.ok--
 s.answers[j]=ok
 }
 if(k===7){
 let id=b.grid.findIndex((q,i)=>!s.hit.includes(i)&&q.v===0&&near(q,200/b.rows))
 if(id>=0){ok=true;s.hit.push(id)}
 done=s.hit.length===b.need
 }
 if(k!==4&&k!==5){if(ok)s.ok++;else s.miss++;ev.result=ok?'命中':ev.stale?'旧坐标':'失误'}
 b.events.push(ev);record(t)
 if(k===1){reaction(t);if(live)draw(b,s,t)}
 else if(done)finish(reason)
 else draw(b,s,t)
}
function result(r,s){
 let j=r.l,e=r.events,ok=s.ok,n,extra='',pass=false
 if(!r.k){n=30;pass=ok===30&&s.miss<=2;extra='旧坐标误点 '+e.filter(x=>x.stale).length+' 次 · 换位后再次点中 '+s.switches.map(a=>a.recovery==null?'—':a.recovery+'ms').join(' / ')}
 if(r.k===1){n=12;pass=ok>=10&&(s.early||0)<=1;extra='点中耗时中位数 '+(ok?median(e.filter(a=>a.result==='命中').map(a=>a.elapsed))+'ms':'—')+' · 超时 '+e.filter(x=>x.result==='超时').length+'（含迟到 '+e.filter(x=>x.result==='迟到').length+'） · 提前点击 '+(s.early||0)}
 if(r.k===2){n=r.p.length;pass=ok>=n*.9;extra='原位点击'}
 if(r.k===3){n=12;pass=ok>=9;extra='首击命中 '+e.filter(a=>a.attempt===1&&a.result==='命中').length+' · 补中 '+e.filter(a=>a.attempt===2&&a.result==='命中').length}
 if(r.k===4){
 const mem=r.seq.filter((v,i)=>s.mem[i]===v).length
 n=r.quota+r.alarms.length+r.seq.length;ok=s.ok+s.alarms.length+mem;pass=ok===n&&s.miss<=2
 extra='绿靶 '+s.ok+'/'+r.quota+' · 红灯 '+s.alarms.length+'/'+r.alarms.length+(r.seq.length?' · 符号 '+mem+'/'+r.seq.length:'')+' · 空击 '+s.miss
 }
 if(r.k===5){n=1;pass=ok===1;extra='完成路程 '+Math.floor(clamp((s.far-60)/1080,0,1)*100)+'%'}
 if(r.k===6){n=16;ok=r.steps.filter((a,i)=>a.stop?s.answers[i]===undefined&&r.duration>=(i+1)*r.beat:s.answers[i]===true).length;pass=ok>=(j<2?14:15);extra='红叉时误点 '+e.filter(a=>r.steps[a.beat].stop).length+' · 错误点击 '+s.miss}
 if(r.k===7){n=r.need||16+j*2;pass=ok===n&&s.miss<=2;extra='首次点击 '+(e.length?fmt(e[0].t):'—')+' · 长停顿 (>500ms) '+e.filter((v,i)=>i&&v.t-e[i-1].t>500).length}
 return {ok,n,pass,extra}
}
function timed(b,state,outcome,pass){
 const k=b.k,duration=b.duration
 // Timed boards use milliseconds throughout. Charge once for each failed prompt.
 let elapsed=duration,errors=state.miss
 if(k===0||k===7)errors+=outcome.n-outcome.ok
 if(k===1){
   errors=12-state.ok+(state.early||0)
   elapsed=sum(b.events.filter(e=>e.result==='命中').map(e=>e.elapsed))+(12-state.ok)*b.window
 }
 if(k===2){errors=outcome.n-outcome.ok;elapsed=Math.max(0,duration-b.go)}
 if(k===3)errors+=12-state.i-(state.tries?1:0)
 if(k===4)errors+=outcome.n-outcome.ok
 if(k===5&&!pass){elapsed=Math.max(30000*b.speed,duration);errors=1}
 if(k===6){
   errors=16-outcome.ok
   elapsed=sum(b.steps.map((a,i)=>a.stop?0:state.answers[i]===true?
     Math.min(b.beat,b.events.find(e=>e.beat===i).t-i*b.beat):b.beat))
 }
 elapsed=Math.round(elapsed/b.speed)
 return {score:elapsed+2000*errors,elapsed}
}
if(standard)l=starts[k]-1
function valid(ok){if(!ok)throw Error('invalid round')}
setup()
valid(Number.isInteger(duration)&&duration>=0&&duration<=b.limit&&duration/b.speed<=elapsed+50)
valid(Array.isArray(events)&&events.length<=(k===5?10000:800)&&Array.isArray(shown)&&shown.length<=(k===1?12:0))
let prev=-1
for(const e of events){
 valid(!e.marker&&Number.isInteger(e.t)&&e.t>=prev&&e.t<=duration)
 prev=e.t
}
const timeline=[...shown.map(t=>({t,marker:true})),...events].sort((a,b)=>a.t-b.t)
for(const e of timeline){
 valid(live&&Number.isInteger(e.t)&&e.t>=time&&e.t<=duration)
 time=e.t
 if(e.marker){valid(k===1&&!e.type);update(time);continue}
 const {x,y,type}=e
 valid(Number.isFinite(x)&&Number.isFinite(y)&&x>=-100&&x<=1300&&y>=-100&&y<=640)
 valid(type==='down'? !state.down:k===5&&state.down&&(type==='up'||type==='drag'))
 valid(e.display==null||Number.isInteger(e.display)&&e.display>=0&&e.display<=time)
 input(e,type,e.display)
}
if(live){time=duration;update(time)}
valid(!live&&duration-time<=Math.max(100,30*b.speed))
b.duration=duration
const outcome=result(b,state),pass=outcome.pass&&!reason
const partial=k===5?clamp((state.far-60)/1080,0,1):outcome.ok/outcome.n
const timing=timed(b,state,outcome,pass)
if(standard)return {pass,...timing}
return {pass,score:stage*1000+(pass?1000:Math.floor(900*partial)),elapsed:timing.score}
}
