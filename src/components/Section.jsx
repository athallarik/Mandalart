import { cn } from '@/lib/cn'

/** Swiss section: opened by a 2px ink rule and an uppercase label; no box around content. */
export function Section({ title, aside, children, className, as: Tag = 'section', id }) {
  return (
    <Tag className={cn('border-t-2 border-ink pt-3', className)} aria-labelledby={id}>
      {(title || aside) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 id={id} className="label text-[0.75rem]">{title}</h2>}
          {aside}
        </div>
      )}
      {children}
    </Tag>
  )
}
