import { cn } from '@/shared/lib/cn'

/** A titled card. */
export function Section({ title, aside, children, className, as: Tag = 'section', id }) {
  return (
    <Tag className={cn('card p-5 md:p-6', className)} aria-labelledby={id}>
      {(title || aside) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 id={id} className="text-[1.0625rem] font-bold">{title}</h2>}
          {aside}
        </div>
      )}
      {children}
    </Tag>
  )
}
