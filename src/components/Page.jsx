import { cn } from '@/lib/cn'

/** Page container with consistent width and heading rhythm. */
export function Page({ title, subtitle, actions, children, className, width = 'max-w-6xl' }) {
  return (
    <main className={cn('mx-auto px-4 pb-10 pt-6 md:px-6 md:pt-8', width, className)}>
      {(title || actions) && (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            {subtitle && <p className="label mb-2 text-muted">{subtitle}</p>}
            {title && <h1 className="display text-[2.25rem] text-balance md:text-[3rem]">{title}</h1>}
          </div>
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </main>
  )
}
