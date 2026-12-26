import {test} from 'node:test'
import assert from 'node:assert/strict'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/applecalendar.json' with {type:'json'}
import create from '../component/views/addevent.json' with {type:'json'}
import calendar from '../component/views/systemcalendar.json' with {type:'json'}
import fixture from './fixtures/systemcalendar.json' with {type:'json'}
import contracts from './fixtures/contracts-apple.json' with {type:'json'}

// Exercise the page mappings without dispatching to a calendar or device.
const controls = nodes => nodes.flatMap(node=>[node,...controls(node.children??[])])
const action = (page,id) => page.actions.find(a=>a.id===id)
const inputs = (a,state,row) => Object.fromEntries(Object.entries(a.input).map(([key,ref])=>{
  if (typeof ref!=='string'||!ref.startsWith('$')) return [key,ref]
  const [source,field] = ref.split('.')
  const value = ({$state:state,$row:row})[source]?.[field]
  assert.notEqual(value,undefined,ref)
  return [key,value]
}))
const table=calendar.layout.find(n=>n.type==='table')
const select = row=>{
  const fields={...calendar.state}
  for(const {id,initialField} of controls(table.children)) if(initialField) fields[id]=row[initialField]
  return fields
}
const [event,invitation,allDay]=fixture.events.items

test('Apple grants and local bindings are independent, with no implicit mirror or alerts',()=>{
  assert.equal(manifest.minAidesVersion,'0.8.3')
  for (const entry of [...manifest.skills,...manifest.widgets,...manifest.views]) {
    const local = ['agenda','calendar'].includes(entry.id)
    assert.deepEqual(entry.requires,['connector:'+(local?'calendar':'applecalendar')])
  }
  assert.deepEqual(Object.keys(connector).sort(),['operations','resources'])
  assert.deepEqual(connector.resources,[{id:'apple',type:'resource'}])
  assert.deepEqual(connector.operations.map(op=>op.id),['list','get','create','update','delete'])
  for(const op of connector.operations){
    const read=['list','get'].includes(op.id)
    assert.deepEqual(op.availability,['view','agent'])
    assert.deepEqual(op.resources,['apple'])
    assert.deepEqual(op.effects,read?['read']:[op.id,'outbound'])
    assert.deepEqual(op.execution,{adapter:'host',capability:'apple',version:1,profile:{id:'apple.calendar'},action:read?'read':op.id})
    assert.equal(op.input.additionalProperties,false)
    assert.equal(op.output.additionalProperties,false)
    assert.ok(!('resource' in op.input.properties))
  }
})
test('Creating an event never requires listing events, with independent one-off and series requests',()=>{
  assert.equal(create.dataSources?.length??0,0)
  assert.deepEqual(create.actions.map(a=>a.operation),['create','create'])
  const form={...create.state,title:'Synthetic DST day',allDay:true,timeZone:'America/Los_Angeles',
    start:'2027-03-14T00:00:00-08:00',end:'2027-03-15T00:00:00-07:00',alarmMinutes:0}
  const single=inputs(action(create,'add'),form)
  assert.equal(Date.parse(single.end)-Date.parse(single.start),23*3600000)
  assert.equal(single.alarmMinutes,0)
  assert.equal(single.allDay,true)
  assert.ok(!('count' in single || 'frequency' in single))
  const recurring=inputs(action(create,'series'),{...form,frequency:'monthly',count:6})
  assert.deepEqual(recurring,{...single,frequency:'monthly',count:6})
  for (const id of ['add','series']) {
    assert.deepEqual(controls(create.layout).find(n=>n.type==='result'&&n.action===id).fields,['status','readBack'])
  }
})
test('Search starts empty, uses explicit range and page, and requests details only for the selected occurrence',()=>{
  assert.equal(calendar.dataSources.length,1)
  const [list]=calendar.dataSources
  assert.equal(list.operation,'list')
  assert.deepEqual(inputs(list,calendar.state),{start:'',end:'',query:'',offset:0,limit:25})
  const filters={from:'2027-03-14',until:'2027-03-21',query:'Oak',offset:25}
  assert.deepEqual(inputs(list,filters),{start:filters.from,end:filters.until,query:'Oak',offset:25,limit:25})
  assert.deepEqual(inputs(action(calendar,'details'),{},event),{id:event.id,start:event.start})
  assert.ok(!table.fields.includes('notes'))
  assert.ok(!table.fields.includes('id'))
  const detail=table.children.find(n=>n.type==='result')
  for (const field of ['notes','alarms','otherAlarms']) assert.ok(detail.fields.includes(field))
})
test('Read-only and invited rows hide changes. Repeating scope resets on selection.',()=>{
  const changeGroup=table.children.find(n=>n.visibleWhen==='writable')
  const buttons=controls(changeGroup.children).filter(n=>n.type==='button').map(n=>n.action)
  assert.deepEqual(buttons,calendar.actions.filter(a=>a.operation!=='get').map(a=>a.id))
  assert.equal(select(invitation).writable,false)
  assert.equal(select({...event,writable:false}).writable,false)
  assert.equal(select(event).writable,true)
  assert.equal(select(event).recurring,true)
  const scope=controls(table.children).find(n=>n.id==='span')
  assert.equal(scope.visibleWhen,'recurring')
  assert.deepEqual(scope.options,['this','future'])
  assert.equal(select(allDay).recurring,false)
  assert.equal(select(allDay).span,'this')
})
test('Edits keep the observed revision and approved scope and never clear unrelated fields',()=>{
  const state={...select(event),title:'Edited',notes:'$row.id',alarmMinutes:-1,location:'',span:'future'}
  const observed=contracts.find(c=>c.operation==='delete'&&c.input.span==='future'&&c.expect==='accept').input
  const edits={
    change:{title:'Edited',location:''},
    reschedule:{start:event.start,end:event.end,timeZone:event.timeZone,allDay:false},
    replace:{notes:'$row.id'},clear:{notes:''},alert:{alarmMinutes:-1},remove:{}
  }
  for (const [id,edit] of Object.entries(edits)) {
    const operation=action(calendar,id)
    assert.equal(operation.operation,id==='remove'?'delete':'update')
    assert.deepEqual(inputs(operation,state,event),{...observed,...edit})
    assert.deepEqual(calendar.layout.find(n=>n.type==='result'&&n.action===id).fields,['status','readBack'])
    assert.throws(()=>inputs(operation,state,{...event,revision:undefined}),/revision/)
  }
})
