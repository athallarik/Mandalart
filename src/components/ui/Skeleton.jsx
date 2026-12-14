import { cn } from '@/lib/cn'

export const Skeleton = ({ className }) => <div className={cn('animate-pulse rounded-[var(--radius-cell)] bg-sunk', className)} aria-hidden />
