// Calendar dates are stored as YYYY-MM-DD strings without a time of day.
function main(input, sdk) {
  const from = input.from || new Date().toISOString().slice(0,10)
  const through = new Date(Date.parse(from) + 6*86400000).toISOString().slice(0,10)
  if (through < from) throw new Error('Unsupported date range')
  const items = []
  let offset = 0, revision
  for (;;) {
    const page = sdk.storage.query('list',{sort:'date',limit:500,offset})
    if (revision!==undefined && page.revision!==revision) throw new Error('Calendar changed')
    revision = page.revision
    let finished = false
    for (const row of page.items) {
      if (row.date>through) { finished = true; break }
      if (row.date>=from) items.push({date:row.date,title:row.title})
    }
    offset += page.items.length
    if (finished || offset>=page.total) break
    if (!page.items.length || offset>=4000) throw new Error('Agenda read limit reached')
  }
  return {from,through,count:items.length,items,revision}
}
