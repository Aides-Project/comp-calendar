import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { spawnSync } from 'node:child_process'
import sample from './fixtures/calendar.json' with {type:'json'}
import connector from '../component/connector/calendar.json' with {type:'json'}
import page from '../component/views/calendar.json' with {type:'json'}

function agenda(from,pages) {
  const source = readFileSync(new URL('../component/connector/scripts/agenda.js',import.meta.url),'utf8')
  const input = {from}
  let next = 0
  const sdk = {storage:{query(id,args) {
    assert.equal(id,'list')
    assert.equal(args.sort,'date')
    return structuredClone(pages[next++])
  }}}
  const value = JSON.parse(JSON.stringify(runInNewContext(source+'\nmain(input,sdk)',{input,sdk},{timeout:1000})))
  if (process.env.AIDES_RUNNER) {
    const child = spawnSync(process.env.AIDES_RUNNER,[],{encoding:'utf8',
      input:[{source,input,config:{},resources:[]},...pages].map(x=>JSON.stringify(x)).join('\n')+'\n'})
    assert.equal(child.status,0,'QuickJS exit')
    const lines = child.stdout.trim().split('\n')
    assert.equal(lines.length,next+1)
    assert.deepEqual(JSON.parse(lines.at(-1).slice(1)),value)
  }
  return value
}
test('Include both boundaries across an Australian daylight-saving change',()=>{
  const result = agenda('2026-10-01',[sample.rows])
  assert.equal(result.through,'2026-10-07')
  assert.equal(result.count,3)
  assert.deepEqual(result.items.map(item=>item.date),['2026-10-01','2026-10-04','2026-10-07'])
  assert.deepEqual(Object.keys(result.items[0]).sort(),['date','title'])
})
test('Read further pages only while the requested range is incomplete',()=>{
  const first = {...sample.rows,items:sample.rows.items.slice(0,3)}
  const second = {...sample.rows,items:sample.rows.items.slice(3)}
  assert.equal(agenda('2026-10-01',[first,second]).count,3)
  assert.throws(()=>agenda('2026-10-01',[first,{...second,revision:5}]),/changed/)
  assert.equal(agenda('2025-10-01',[first]).count,0)
})
test('Drags carry both observed versions and may only be requested by the view',()=>{
  const control = page.layout.find(c=>c.type==='calendar')
  const move = page.actions.find(a=>a.id===control.action)
  assert.equal(move.input.revision,'$data.rows.revision')
  assert.deepEqual(move.input.records,[{id:'$row.id',date:'$row.date',title:'$row.title',version:'$row.version'}])
  const save = connector.operations.find(op=>op.id===move.operation)
  assert.deepEqual(save.availability,['view'])
  assert.ok(connector.operations.filter(op=>op.availability.includes('automation')).every(op=>op.effects.join()==='read'))
})

test('Event creation uses the host draft, including its stable identity',()=>{
  const control=page.layout.find(item=>item.type==='calendar')
  const add=page.actions.find(item=>item.id===control.createAction)
  assert.deepEqual(add.input.records,[{id:'$row.id',date:'$row.date',title:'$row.title'}])
  assert.equal(add.input.revision,'$data.rows.revision')
  assert.equal(page.state?.id,undefined)
})
