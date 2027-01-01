import { verify } from './check.js'
export function createApp(html: string) {


const reply=(data:unknown,status=200,cookie='')=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store',...(cookie?{'Set-Cookie':cookie}:{})}})
// 1–8 endless, 9 one eight-event run, 11–18 individual one-round events.
const validGame=(g:number)=>Number.isInteger(g)&&g>=1&&g<=18&&g!==10
return {
 async fetch(req:Request,env:Cloudflare.Env){
 const url=new URL(req.url),path=url.pathname
 if(path==='/')return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}})
 if(!path.startsWith('/api/'))return new Response(null,{status:404})
 const db=env.DB!
 const session=req.headers.get('cookie')?.match(/(?:^|; *)rift=([a-f0-9-]{36})(?:;|$)/)?.[1]
 const id=session||crypto.randomUUID()
 const player=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id))),x=>x.toString(16).padStart(2,'0')).join('')
 const nickname='SKY-'+player.slice(0,8).toUpperCase()
 if(req.method==='GET'&&path==='/api/board'){
 const g=Number(url.searchParams.get('g'))
 if(g!==0&&!validGame(g))return reply({},400)
 const order=g>=9?'ASC':'DESC,elapsed ASC'
 const scores=g?'SELECT player,nickname,score,elapsed FROM best WHERE game='+(100+g):'SELECT player,MAX(nickname) nickname,SUM(score) score,SUM(elapsed) elapsed FROM best WHERE game BETWEEN 101 AND 108 GROUP BY player HAVING COUNT(*)=8'
 const {results}=await db.prepare(`WITH scores AS (${scores}), ranks AS (SELECT nickname,score,elapsed,player=? mine,RANK() OVER(ORDER BY score ${order}) pos,COUNT(*) OVER() total,RANK() OVER(ORDER BY score ${g>=9?"DESC":"ASC,elapsed DESC"})-1 beaten FROM scores)
 SELECT * FROM ranks ORDER BY mine DESC,pos,nickname LIMIT 51`).bind(player).all()
 const progress=await db.prepare('SELECT game-100 AS game,score FROM best WHERE player=? AND game BETWEEN 101 AND 108 ORDER BY game').bind(player).all()
 return reply({nickname,rows:results,mine:progress.results},200,session?'':'rift='+id+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000'+(url.protocol==='https:'?'; Secure':''))
 }
 if(!session||req.method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json')return reply({},403)
 if(Number(req.headers.get('content-length')??Infinity)>600000)return reply({},413)
 const data:any=await req.json().catch(()=>null)
 if(!data)return reply({},400)
 const key='v3-'+crypto.randomUUID(),time=Date.now()
 if(path==='/api/start'){
 const g=data.game
 if(!validGame(g))return reply({},400)
 await db.prepare('INSERT OR REPLACE INTO tickets(player,ticket,game,stage,issued) VALUES(?,?,?,0,?)').bind(player,key,g,time).run()
 return reply({ticket:key})
 }
 if(path!=='/api/submit'||typeof data.ticket!=='string'||!data.ticket.startsWith('v3-'))return reply({},400)
 const row=await db.prepare('SELECT game,stage,issued FROM tickets WHERE player=? AND ticket=?').bind(player,data.ticket).first<{game:number,stage:number,issued:number}>()
 if(!row||time-row.issued>3600000)return reply({},409)
 const {game,stage}=row
 const auto=game===9, endless=game<=8
 const event=auto?stage:game%10-1
 let verdict
 try{verdict=verify(event,endless?stage:0,data,time-row.issued,!endless)}catch{return reply({},422)}
 const pass=verdict.pass
 // The stored ticket is single use. Only the server appends a running total.
 const score=verdict.score+(auto?Number(data.ticket.split(':')[1]||0):0)
 const elapsed=(verdict.elapsed??0)+(auto||endless?Number(data.ticket.split(':')[2]||0):0)
 const advance=auto?stage<7:endless&&pass
 const nextKey=advance?key+':'+score+':'+elapsed:key
 const res=await db.batch([
 db.prepare('INSERT INTO best(player,nickname,game,score,elapsed) SELECT player,?,game+100,?,? FROM tickets WHERE player=? AND ticket=? AND (game<>9 OR stage=7) ON CONFLICT(player,game) DO UPDATE SET score=excluded.score,elapsed=excluded.elapsed WHERE (best.game<=108 AND (excluded.score>best.score OR (excluded.score=best.score AND excluded.elapsed<best.elapsed))) OR (best.game>=109 AND excluded.score<best.score)').bind(nickname,score,elapsed,player,data.ticket),
 advance?db.prepare('UPDATE tickets SET ticket=?,stage=stage+1,issued=? WHERE player=? AND ticket=?').bind(nextKey,time,player,data.ticket):db.prepare('DELETE FROM tickets WHERE player=? AND ticket=?').bind(player,data.ticket)
 ])
 if(!res[1].meta.changes)return reply({},409)
 return reply({pass,score,elapsed,ticket:advance?nextKey:null})
 }
}
}
