import { useMascot } from './mascotContext'
import { Tunas } from './Tunas'

/** Small card showing how far Tunas has grown this period. */
export function TunasCard({ growth, className = '' }) {
  const { mode } = useMascot()
  if (mode === 'off') return null
  const caption = growth.flower
    ? 'Tunasmu mekar karena target naik.'
    : growth.leaves >= 4 ? 'Daun penuh. Akarnya kuat.' : 'Tiap tonggak beruntun (3, 7, 14 hari) menumbuhkan satu daun.'
  return (
    <section className={`card flex items-center gap-4 p-4 ${mode === 'calm' ? 'tunas-still' : ''} ${className}`} aria-label="Tunas">
      <Tunas size={60} leaves={growth.leaves} flower={growth.flower} face={growth.streak > 0 ? 'happy' : 'smile'} className="shrink-0" />
      <div className="min-w-0">
        <p className="font-bold">Tunas</p>
        <p className="text-[0.8125rem] text-muted">{caption}</p>
        <p className="mt-1 text-[0.8125rem]"><span className="font-semibold">Terpanjang:</span> {growth.longest} hari</p>
      </div>
    </section>
  )
}
