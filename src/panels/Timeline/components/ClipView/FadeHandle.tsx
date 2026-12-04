import type { Edge, FadeSpan } from '../../../../lib/clip'
import { FadeDot } from './FadeDot'

const LABELS: Record<Edge, string> = {
  start: 'Fade in',
  end: 'Fade out',
}
const SILENT_LABELS: Record<Edge, string> = {
  start: 'Where the fade in starts',
  end: 'Where the fade out ends',
}

type Props = {
  which: Edge
  span: FadeSpan
  /** The volume line's height (0 to 1), which the top dot rides. */
  level: number
  /** The clip edge the fade runs from, on the timeline. */
  edge: number
  clipWidth: number
  pixelsPerSecond: number
  /** Shows the dots even when the pointer isn't over the clip. */
  active: boolean
  snap: (time: number) => number
  onGrab: () => void
  onChange: (which: Edge, span: FadeSpan) => void
}

/**
 * A fade's dots: one on the volume line that drags where the fade reaches it and, once there's
 * a fade, one at the bottom that drags where it starts being silent. The envelope draws the ramp.
 */
export function FadeHandle({
  which,
  span,
  level,
  edge,
  clipWidth,
  pixelsPerSecond,
  active,
  snap,
  onGrab,
  onChange,
}: Props) {
  const dot = {
    which,
    level,
    edge,
    clipWidth,
    pixelsPerSecond,
    active,
    snap,
    onGrab,
  }

  return (
    <>
      <FadeDot
        {...dot}
        point="full"
        distance={span.full}
        title={`${LABELS[which]} (drag, Shift to not snap; double-click to clear)`}
        onMove={(full) => onChange(which, { ...span, full })}
        onReset={() => onChange(which, { silent: 0, full: 0 })}
      />
      <FadeDot
        {...dot}
        point="silent"
        distance={span.silent}
        hidden={span.full === 0}
        title={`${SILENT_LABELS[which]}, silent toward the edge (drag, Shift to not snap; double-click to put it at the edge)`}
        onMove={(silent) => onChange(which, { ...span, silent })}
        onReset={() => onChange(which, { ...span, silent: 0 })}
      />
    </>
  )
}
