import { motion } from 'motion/react'

/** "Done today" mark: a sage seal with a tick that presses in like a stamp. */
export function Hanko({ className, size = 14 }) {
  return (
    <motion.svg
      viewBox="0 0 14 14" width={size} height={size} className={className}
      initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', duration: 0.3, bounce: 0.2 }}
      role="img" aria-label="Tercapai hari ini"
    >
      <circle cx="7" cy="7" r="7" fill="var(--done)" />
      <path d="M3.8 7.3l2.1 2.1 4.3-4.5" fill="none" stroke="var(--on-done)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </motion.svg>
  )
}
