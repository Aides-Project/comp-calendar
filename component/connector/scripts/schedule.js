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
// The host resolves the current civil day and validates local times across DST.
function main(input,sdk) {
  if (!input.date && input.daysFromToday === undefined) throw new Error('Choose a date')
  if (input.date && input.daysFromToday !== undefined) throw new Error('Choose one date')
  const date = input.date || shiftDay(sdk.context.today,input.daysFromToday)
  const time = input.time
  const timeZone = input.timeZone || sdk.context.timeZone
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || !input.title.trim()) throw new Error('Check event time and title')
  if (!!input.id !== Number.isSafeInteger(input.version)) throw new Error('Both ID and observed version are required for a move')
  const id = input.id || (date+'-'+time+'-'+input.title.trim()).slice(0,80)
  const page = sdk.storage.query('list',{ids:[id],fields:['id','version'],limit:1})
  if (input.id ? page.items[0]?.version !== input.version : page.items.length) throw new Error('Calendar changed')
  const event = {id,date,time,timeZone,title:input.title.trim()}
  if (input.id) event.version = input.version
  return {proposal:{operation:'commit',input:{revision:page.revision,records:[event]}}}
}
