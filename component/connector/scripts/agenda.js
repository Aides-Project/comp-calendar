// Use UTC only as an arithmetic grid for date-only strings. Never read the machine clock.
function shiftDay(day, delta) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isSafeInteger(delta)) throw new Error('Invalid calendar date')
  const date = new Date(day + 'T00:00:00Z')
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== day) throw new Error('Invalid calendar date')
  date.setUTCDate(date.getUTCDate() + delta)
  const result = date.toISOString()
  if (!/^\d{4}-/.test(result) || result.startsWith('0000')) throw new Error('Unsupported date range')
  return result.slice(0,10)
}
// End of SDK date helper
function main(input,sdk) {
  const from = input.from || sdk.context.today
  const through = shiftDay(from,6)
  const page = sdk.storage.query('list',{
    where:[{field:'date',op:'gte',value:from},{field:'date',op:'lte',value:through}],
    sort:'date',fields:['date','time','timeZone','title'],limit:500
  })
  const items = page.items.map(({date,time,timeZone,title})=>({
    date,time,timeZone,title,allDay:time === '' && timeZone === ''
  }))
  return {from,through,timeZone:sdk.context.timeZone,count:page.total,items,
    partial:page.partial || page.total > items.length,revision:page.revision}
}
