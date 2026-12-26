import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {cpSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import agenda from '../component/widgets/agenda.json' with {type:'json'}
import apple from '../component/views/systemcalendar.json' with {type:'json'}
import writeOnly from '../component/views/addevent.json' with {type:'json'}
import local from '../component/views/calendar.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import cases from './fixtures/contracts-chat.json' with {type:'json'}

test('Separate read-only summaries reuse native labels and only the listed event fields',()=>{
  assert.equal(writeOnly.chat,undefined)
  assert.equal(writeOnly.dataSources?.length??0,0)
  assert.equal(local.chat,undefined)
  assert.equal(agenda.target,'calendar')
  for(const [page,source,empty,fields] of [
    [agenda,cases[0],cases[1],['title','date','time','timeZone','allDay']],
    [apple,cases[2],cases[3],['title','start','end','allDay','timeZone']]
  ]){
    assert.deepEqual(page.chat,[{
      mode:'summary',connector:source.connector,operation:source.operation,layout:'list',
      fields:fields.map(field=>'items.'+field)
    }])
    assert.deepEqual(empty.output.items,[])
    const data=page.dataSources.find(s=>s.operation===source.operation)
    const list=page.layout.find(n=>n.source===data.id&&['list','table'].includes(n.type))
    for(const row of source.output.items) for(const field of fields) assert.ok(Object.hasOwn(row,field))
    for(const locale of [en,zh]) for(const key of [page.title,page.emptyState,...fields.map(f=>list.columns[f].label)]){
      assert.ok(locale[key.slice('@l10n:'.length)],key)
    }
  }
})

test('Apple events preserve both UTC endpoints, zone and all-day flag across midnight and DST',()=>{
  const [night,day]=cases[2].output.items
  const {columns}=apple.layout.find(n=>n.type==='table')
  for(const endpoint of ['start','end']){
    assert.equal(columns[endpoint].format,'dateTime')
    assert.equal(columns[endpoint].timeZone,'UTC')
  }
  const date=new Intl.DateTimeFormat('en-CA',{timeZone:night.timeZone,dateStyle:'short'})
  assert.notEqual(date.format(Date.parse(night.start)),date.format(Date.parse(night.end)))
  assert.equal(night.allDay,false)
  assert.equal(day.allDay,true)
  assert.equal(Date.parse(day.end)-Date.parse(day.start),23*3600000)
})

test('The CLI rejects cross-source reads, undeclared details and automatic invocation',t=>{
  const cli=process.env.AIDES_COMPONENT_CLI??'.aides-tools/cli/index.mts'
  const dir=mkdtempSync(join(tmpdir(),'calendar-summary-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const root=join(dir,'component')
  cpSync(new URL('../component',import.meta.url),root,{recursive:true})
  const inspect=()=>spawnSync(process.execPath,[cli,'inspect',root,'--json'],{encoding:'utf8'})
  const result=inspect()
  assert.equal(result.status,0,result.stderr)
  const details=JSON.parse(result.stdout)
  assert.deepEqual(details.chatPages.sort(),['views/systemcalendar.json','widgets/agenda.json'])
  assert.equal(details.hostRequirements.chatSummary,1)
  for(const [path,page,change,reason] of [
    ['widgets/agenda.json',agenda,{...apple.chat[0]},'dependency'],
    ['widgets/agenda.json',agenda,{fields:['items.id']},'chat'],
    ['views/systemcalendar.json',apple,{fields:['items.notes']},'chat'],
    ['views/systemcalendar.json',apple,{autoRun:true},'unknownField']
  ]){
    const file=join(root,path)
    writeFileSync(file,JSON.stringify({...page,chat:[{...page.chat[0],...change}]}))
    const denied=inspect()
    assert.equal(denied.status,1)
    const error=JSON.parse(denied.stderr)
    assert.equal(error.code,reason)
    assert.ok(error.field.startsWith(path+'#/chat/'),error.field)
    writeFileSync(file,JSON.stringify(page))
  }
})
