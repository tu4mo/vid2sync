import type { ReactNode } from 'react'

import { Burst } from './Burst'

type Props = {
  /** Bursts each time this goes up; nothing at 0. */
  count: number
  children: ReactNode
}

/** Wraps `children` so sparkles can burst out of them. */
export function Sparkles({ count, children }: Props) {
  return (
    <span className="relative inline-flex">
      {children}
      {/* Keyed by the count, so each new one remounts the burst and replays the animation. */}
      {count > 0 && <Burst key={count} />}
    </span>
  )
}
