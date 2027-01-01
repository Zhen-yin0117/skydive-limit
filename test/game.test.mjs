import test from 'node:test'
import assert from 'node:assert/strict'
import {makeServer} from '../server.mjs'
import {verify} from '../worker/check.js'

test('local practice and isolated leaderboard', async t => {
  const server = makeServer()
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  t.after(() => server.close())
  const origin = 'http://127.0.0.1:' + server.address().port
  assert.match(await (await fetch(origin)).text(), /Skydive Limit/)
  const board = await fetch(origin+'/api/board?g=16')
  const cookie = board.headers.get('set-cookie').split(';')[0]
  assert.deepEqual((await board.json()).rows, [])
  const post = (action, data) => fetch(origin+'/api/'+action, {
    method:'POST', headers:{cookie,origin,'content-type':'application/json'},body:JSON.stringify(data)
  })
  const {ticket} = await (await post('start',{game:16})).json()
  assert.ok(ticket)
  const rejected = await post('submit',{ticket,score:999999,events:[],shown:[],duration:1})
  assert.equal(rejected.status,422)
  assert.equal((await post('start',{game:10})).status,400)
})
test('all eight tests reject unfinished rounds', () => {
  for(let i=0;i<8;i++) assert.throws(()=>verify(i,0,{ticket:'fixture',events:[],shown:[],duration:0},100,true))
})
