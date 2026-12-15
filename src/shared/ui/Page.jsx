import { cn } from '@/shared/lib/cn'

/** Page container with consistent width and heading rhythm. */
export function Page({ title, subtitle, actions, children, className, width = 'max-w-6xl' }) {
  return (
    <main className={cn('mx-auto px-4 pb-12 pt-6 md:px-8 md:pt-8', width, className)}>
      {(title || actions) && (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            {subtitle && <p className="label mb-1.5 text-muted">{subtitle}</p>}
            {title && <h1 className="display text-[2.25rem] text-balance md:text-[2.75rem]">{title}</h1>}
          </div>
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </main>
  )
}
