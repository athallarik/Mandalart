import { Toaster as Sonner } from 'sonner'

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      offset={88}
      toastOptions={{
        className: 'font-sans',
        style: { background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--rule)', boxShadow: 'var(--shadow-float)', borderRadius: '12px' },
      }}
    />
  )
}
