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

import { TodayCard } from '@/features/grid/TodayCard'
const sparse = { ...tree, goal: 'Jadi manusia terbaik', aspects: tree.aspects.map((a, i) => (i === 0 ? { ...a, title: 'Kesehatan', actions: [null, null, null, { ...tree.aspects[1].actions[0], title: 'Tidur' }, null, null, null, null] } : { id: null, position: i, title: null, actions: Array(8).fill(null), removedActions: [] })) }
function GridScreen() {
  const q = new URLSearchParams(location.search)
  const t = q.get('sparse') ? sparse : tree
  const [zoomed, setZoomed] = useState(q.get('zoom') ? 0 : null)
  const model = buildGridModel(t, indexLogs(logs), { today, from: addDays(today, -6), to: today, pending: new Map([['a1', 'up']]) })
  const noop = () => {}
  const desktop = window.innerWidth >= 768
  const banner = <SuggestionBanner items={t === tree ? [{ suggestion: suggestions[0], action: tree.aspects[0].actions[0] }] : []} />
  return (
    <main className="mx-auto max-w-[84rem] px-4 pb-10 pt-6 md:px-6 md:pt-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-5">
          <GridHeader tree={t} today={today} />
          <div className="flex flex-col gap-4 lg:hidden"><TodayCard model={model} streak={6} today={today} />{banner}</div>
          {desktop ? <MandalartGrid model={model} onAction={noop} onAspect={noop} onAddAction={noop} onAddAspect={noop} />
            : <MobileGrid model={model} zoomed={zoomed} setZoomed={setZoomed} onAction={noop} onAddAction={noop} onAddAspect={noop} />}
        </div>
        <aside className="hidden flex-col gap-4 lg:flex"><TodayCard model={model} streak={6} today={today} />{banner}</aside>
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
            <h2 data-hue={g.slot} className="mb-2.5 flex items-center gap-2.5 text-[1.0625rem] font-bold"><span className="dye-solid grid size-7 place-items-center rounded-[8px] text-xs">{g.slot + 1}</span>{g.title}</h2>
            <ul className="flex flex-col gap-2">{g.actions.map((a) => <LogRow key={a.id} hue={g.slot} action={a} log={by.get(a.id)?.get(today)} date={today} today={today} onLog={onLog} />)}</ul>
          </section>
        ))}
      </div>
    </main>
  )
}
register('log', LogScreen)

import { StepChart } from '@/features/action/StepChart'
import { SuggestionCard } from '@/features/action/SuggestionCard'
import { DayStrip } from '@/features/action/DayStrip'
import { buildChartSeries } from '@/features/action/chartModel'

function ActionScreen() {
  const a = tree.aspects[0].actions[0]
  const b = tree.aspects[1].actions[0]
  const by = indexLogs(logs)
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <h1 className="text-[1.75rem] font-bold">{a.title}</h1>
      <SuggestionCard suggestion={suggestions[0]} action={a} today={today} />
      <section className="rounded-[var(--radius-panel)] border border-rule bg-surface p-5">
        <StepChart series={buildChartSeries(a, by.get('a1'), addDays(today, -24), today)} unit={a.unit} />
      </section>
      <section className="rounded-[var(--radius-panel)] border border-rule bg-surface p-5">
        <DayStrip action={b} logsByDate={by.get('b1')} today={today} dates={Array.from({ length: 28 }, (_, i) => addDays(today, i - 27))} />
      </section>
    </main>
  )
}
register('action', ActionScreen)

import LoginPage from '@/features/auth/LoginPage'
import { StepAspects } from '@/features/wizard/StepAspects'
import { StepActions } from '@/features/wizard/StepActions'
import { treeToDraft } from '@/features/wizard/wizardModel'
import { AppShell } from '@/components/AppShell'
import { Routes, Route } from 'react-router'
register('login', LoginPage)

function WizardScreen() {
  const [draft, setDraft] = useState(() => treeToDraft(tree, today))
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-10 px-4 py-8">
      <StepAspects draft={draft} setDraft={setDraft} />
      <StepActions draft={draft} setDraft={setDraft} errors={{ '0:2': 'Isi target awal untuk aksi angka' }} />
    </main>
  )
}
register('wizard', WizardScreen)

const LONG = 'Membaca dan merangkum minimal satu paper machine learning terbaru setiap hari kerja'
const stress = {
  ...tree,
  goal: 'Menjadi machine learning engineer yang bisa membangun, men-deploy, dan memelihara sistem produksi berskala besar',
  aspects: tree.aspects.map((a, i) => (i === 0 ? { ...a, title: 'Pengembangan kemampuan teknis', actions: a.actions.map((x) => x && { ...x, title: LONG }) } : a)),
}
function StressScreen() {
  const model = buildGridModel(stress, indexLogs(logs), { today, from: addDays(today, -6), to: today })
  const noop = () => {}
  return (
    <Routes><Route element={<AppShell />}><Route path="*" element={
      <main className="mx-auto max-w-6xl px-4 pb-10 pt-6 md:px-6 md:pt-8">
        <GridHeader tree={stress} today={today} streak={123} todayCount={{ done: 64, total: 64 }} />
        <div className="mx-auto max-w-[56rem]">
          {window.innerWidth >= 768 ? <MandalartGrid model={model} onAction={noop} onAspect={noop} onAddAction={noop} onAddAspect={noop} />
            : <MobileGrid model={model} zoomed={new URLSearchParams(location.search).get('zoom') ? 0 : null} setZoomed={noop} onAction={noop} onAddAction={noop} onAddAspect={noop} />}
        </div>
      </main>} /></Route></Routes>
  )
}
register('stress', StressScreen)

const name = new URLSearchParams(location.search).get('s') ?? 'grid'
const Screen = screens[name] ?? (() => <p>unknown screen</p>)
createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={new QueryClient()}><MemoryRouter><Screen /></MemoryRouter></QueryClientProvider>,
)
