import { cn } from '@/lib/cn'

/** Page container with consistent width and heading rhythm. */
export function Page({ title, subtitle, actions, children, className, width = 'max-w-6xl' }) {
  return (
    <main className={cn('mx-auto px-4 pb-10 pt-6 md:px-6 md:pt-8', width, className)}>
      {(title || actions) && (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            {title && <h1 className="text-[1.375rem] font-bold leading-tight text-balance md:text-[1.75rem]">{title}</h1>}
            {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
          </div>
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </main>
  )
}
