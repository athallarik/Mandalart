import { motion } from 'motion/react'

/** Vermilion "done today" stamp. */
export function Hanko({ className, size = 18 }) {
  return (
    <motion.svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      className={className}
      initial={{ scale: 1.35, rotate: -14, opacity: 0 }}
      animate={{ scale: 1, rotate: -6, opacity: 1 }}
      transition={{ type: 'spring', duration: 0.32, bounce: 0.25 }}
      role="img"
      aria-label="Tercapai hari ini"
    >
      <circle cx="10" cy="10" r="8.6" fill="var(--surface)" stroke="var(--shu)" strokeWidth="1.6" />
      <circle cx="10" cy="10" r="6.4" fill="none" stroke="var(--shu)" strokeWidth="0.8" opacity="0.6" />
      <path d="M6.6 10.3l2.2 2.2 4.6-4.8" fill="none" stroke="var(--shu)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </motion.svg>
  )
}
