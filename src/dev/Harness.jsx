import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@/index.css'
import { indexLogs } from '@/data/logs'
import { addDays } from '@/domain/dates'
import { buildGridModel } from '@/features/grid/gridModel'
import { MandalartGrid } from '@/features/grid/MandalartGrid'
import { MobileGrid } from '@/features/grid/MobileGrid'
import { GridHeader } from '@/features/grid/GridHeader'
import { SuggestionBanner } from '@/features/grid/SuggestionBanner'
import { logs, suggestions, today, tree } from './fixtures'

const screens = {}
const register = (name, C) => { screens[name] = C }

function GridScreen() {
  const [zoomed, setZoomed] = useState(new URLSearchParams(location.search).get('zoom') ? 0 : null)
  const model = buildGridModel(tree, indexLogs(logs), { today, from: addDays(today, -6), to: today, pending: new Map([['a1', 'up']]) })
  const noop = () => {}
  const desktop = window.innerWidth >= 768
  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-6 md:px-6 md:pt-8">
      <GridHeader tree={tree} today={today} streak={6} todayCount={model.today} />
      <SuggestionBanner items={[{ suggestion: suggestions[0], action: tree.aspects[0].actions[0] }]} />
      <div className="mx-auto max-w-[56rem]">
        {desktop ? <MandalartGrid model={model} onAction={noop} onAspect={noop} onAddAction={noop} onAddAspect={noop} />
          : <MobileGrid model={model} zoomed={zoomed} setZoomed={setZoomed} onAction={noop} onAddAction={noop} onAddAspect={noop} />}
      </div>
    </main>
  )
}
register('grid', GridScreen)

import { LogRow } from '@/features/log/LogRow'
import { LogDatePicker } from '@/features/log/LogDatePicker'
import { rowsForDate, editableDates } from '@/features/log/logModel'

function LogScreen() {
  const [all, setAll] = useState(logs)
  const by = indexLogs(all)
  const onLog = (actionId, date, patch) => setAll((l) => [...l.filter((x) => !(x.actionId === actionId && x.date === date)), { actionId, date, value: null, done: null, ...l.find((x) => x.actionId === actionId && x.date === date), ...patch }])
  return (
    <main className="mx-auto max-w-2xl px-4 pb-10 pt-6">
      <h1 className="text-[1.375rem] font-bold md:text-[1.75rem]">Catat</h1>
      <p className="mb-6 mt-1 text-muted">Senin, 14 Desember</p>
      <LogDatePicker dates={editableDates(today)} value={today} today={today} onChange={() => {}} />
      <div className="mt-6 flex flex-col gap-8">
        {rowsForDate(tree, today).slice(0, 3).map((g) => (
          <section key={g.id}>
            <h2 className="mb-3 text-[1.125rem] font-bold">{g.title}</h2>
            <ul className="flex flex-col gap-2">{g.actions.map((a) => <LogRow key={a.id} action={a} log={by.get(a.id)?.get(today)} date={today} today={today} onLog={onLog} />)}</ul>
          </section>
        ))}
      </div>
    </main>
  )
}
register('log', LogScreen)

const name = new URLSearchParams(location.search).get('s') ?? 'grid'
const Screen = screens[name] ?? (() => <p>unknown screen</p>)
createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={new QueryClient()}><MemoryRouter><Screen /></MemoryRouter></QueryClientProvider>,
)
