import { motion } from 'motion/react'

/** "Done today" mark: a solid signal-red square that drops in like a stamp. */
export function Hanko({ className, size = 14 }) {
  return (
    <motion.svg
      viewBox="0 0 14 14" width={size} height={size} className={className}
      initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', duration: 0.3, bounce: 0.2 }}
      role="img" aria-label="Tercapai hari ini"
    >
      <rect width="14" height="14" fill="var(--shu)" />
      <path d="M3.6 7.3l2.2 2.2 4.6-4.8" fill="none" stroke="var(--on-shu)" strokeWidth="1.8" strokeLinecap="square" />
    </motion.svg>
  )
}
