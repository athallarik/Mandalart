import { Segmented } from '@/components/ui/Segmented'
import { Field, TextInput } from '@/components/ui/Field'
import { formatDate } from '@/lib/format'
import { PERIODS, periodEnd } from './wizardModel'

export function StepPeriod({ draft, setDraft, error }) {
  const end = draft.period === 'custom' ? draft.customEnd : periodEnd(draft.startDate, draft.period)
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span id="period-label" className="text-sm font-medium">Lama periode</span>
        <Segmented label="Lama periode" value={draft.period} options={PERIODS}
          onChange={(period) => setDraft((d) => ({ ...d, period }))} className="w-fit max-w-full overflow-x-auto" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Mulai">
          {({ id }) => <TextInput id={id} type="date" value={draft.startDate} onChange={(e) => setDraft((d) => ({ ...d, startDate: e.target.value }))} />}
        </Field>
        {draft.period === 'custom' && (
          <Field label="Selesai" error={error}>
            {({ id, describedBy, invalid }) => (
              <TextInput id={id} type="date" min={draft.startDate} value={draft.customEnd} aria-describedby={describedBy} aria-invalid={invalid}
                onChange={(e) => setDraft((d) => ({ ...d, customEnd: e.target.value }))} />
            )}
          </Field>
        )}
      </div>
      {end && end > draft.startDate && (
        <p className="text-muted">
          Periode berjalan <span className="font-medium text-ink">{formatDate(draft.startDate)}</span> sampai{' '}
          <span className="font-medium text-ink">{formatDate(end)}</span>. Di akhir periode kamu dapat ringkasan, lalu bisa mulai Mandalart baru.
        </p>
      )}
    </div>
  )
}
