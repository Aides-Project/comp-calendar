import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { spawnSync } from 'node:child_process'
import cases from './fixtures/contracts-chat.json' with {type:'json'}
import sample from './fixtures/calendar.json' with {type:'json'}
import connector from '../component/connector/calendar.json' with {type:'json'}
import page from '../component/views/calendar.json' with {type:'json'}

const context = {today:'2026-10-01',timeZone:'Australia/Melbourne'}
function run(name,input,rows) {
  const source = readFileSync('component/connector/scripts/'+name+'.js','utf8')
  const requests = [], results = []
  const sdk = {context,storage:{query(id,args) {
    assert.equal(id,'list')
    requests.push({id,input:args})
    const matches = rows.filter(row=>args.ids?args.ids.includes(row.id):args.where.every(w=>
      w.op==='gte'?row.date>=w.value:row.date<=w.value))
    const response = {items:matches.slice(0,args.limit),revision:4,total:matches.length,partial:matches.length>args.limit}
    results.push(response)
    return response
  }}}
  const value = JSON.parse(JSON.stringify(runInNewContext(source+'\nmain(input,sdk)',{input,sdk},{timeout:1000})))
  assert.equal(requests.length,1)
  if (process.env.AIDES_RUNNER) {
    const child=spawnSync(process.env.AIDES_RUNNER,[],{encoding:'utf8',
      input:[{source,input,config:{},resources:[],context},...results].map(x=>JSON.stringify(x)).join('\n')+'\n'})
    assert.equal(child.status,0,'QuickJS exit')
    const lines=child.stdout.trim().split('\n')
    assert.equal(lines.length,2)
    assert.deepEqual(JSON.parse(lines[0].slice(1)),JSON.parse(JSON.stringify(requests[0])))
    assert.deepEqual(JSON.parse(lines[1].slice(1)),value)
  }
  return value
}
test('Local agenda spans DST and ignores 20,000 historical events in one bounded read',()=>{
  const rows=[...Array(20000).fill(sample.rows.items[0]),...sample.rows.items]
  const result=run('agenda',{},rows)
  assert.deepEqual(result,cases[0].output)
  assert.deepEqual(run('agenda',cases[1].input,rows),cases[1].output)
  assert.equal(result.through,'2026-10-07')
  assert.equal(result.count,3)
  assert.deepEqual(result.items.map(item=>item.date),['2026-10-01','2026-10-04','2026-10-07'])
  assert.equal(result.items[0].time,'15:00')
  assert.equal(result.items[1].time,'')
  assert.deepEqual(result.items.map(item=>item.allDay),[false,true,true])
  assert.ok(result.items.every(item=>!('id' in item || 'version' in item)))
  const full=run('agenda',{},Array(510).fill(sample.rows.items[1]))
  assert.equal(full.count,510)
  assert.equal(full.items.length,500)
  assert.equal(full.partial,true)
  assert.equal(run('agenda',{from:'2028-02-25'},[]).through,'2028-03-02')
})
test('Tomorrow 3pm uses the authorized civil day, only proposing a reviewed commit',()=>{
  const input={daysFromToday:1,title:'Meeting',time:'15:00'}
  const value=run('schedule',input,[]).proposal
  assert.equal(value.operation,'commit')
  const row=value.input.records[0]
  assert.equal(row.date,'2026-10-02')
  assert.equal(row.timeZone,context.timeZone)
  assert.equal(row.time,'15:00')
  assert.throws(()=>run('schedule',input,[row]),/changed/)
  assert.throws(()=>run('schedule',{...input,id:row.id,version:1},[{...row,version:2}]),/changed/)
  assert.throws(()=>run('schedule',{...input,time:'25:00'},[]),/time/)
  const update=run('schedule',{...input,time:'16:00',id:row.id,version:2},[{...row,version:2}]).proposal
  assert.equal(update.input.records[0].version,2)
})
test('Dragging an event preserves time and revision. Empty time denotes an all-day event',()=>{
  const control=page.layout.find(c=>c.type==='calendar')
  const move=page.actions.find(a=>a.id===control.action)
  assert.equal(move.input.revision,'$data.rows.revision')
  assert.deepEqual(move.input.records,[{id:'$row.id',date:'$row.date',title:'$row.title',version:'$row.version',time:'$row.time',timeZone:'$row.timeZone'}])
  const add=page.actions.find(a=>a.id===control.createAction)
  assert.equal(add.input.records[0].time,'')
  assert.equal(add.input.records[0].timeZone,'')
  assert.ok(connector.operations.filter(op=>op.availability.includes('automation')).every(op=>op.effects.join()==='read'))
  assert.ok(page.layout.some(node=>node.reference?.includes('timeZone')))
})
