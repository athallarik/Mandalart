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
export const register = (name, C) => { screens[name] = C }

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

const name = new URLSearchParams(location.search).get('s') ?? 'grid'
const modules = import.meta.glob('./screens/*.jsx', { eager: true })
void modules
const Screen = screens[name] ?? (() => <p>unknown screen</p>)
createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={new QueryClient()}><MemoryRouter><Screen /></MemoryRouter></QueryClientProvider>,
)
