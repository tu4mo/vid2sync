import { clsx } from 'clsx'

import type { Edge, FadeSpan } from '../../../../lib/clip'
import { useDrag } from '../../hooks/useDrag'
import { ENVELOPE_INSET_PX, levelTop } from '../../lib/level'

// The side of the clip each fade sits on.
const SIDES = { start: 'left', end: 'right' } as const

type Props = {
  which: Edge
  /** The top dot sets where the fade reaches the volume line, the bottom one where it stops being silent. */
  point: keyof FadeSpan
  /** How far in from the clip edge the dot sits, in seconds. */
  distance: number
  /** The volume line's height (0 to 1), which the top dot rides. */
  level: number
  edge: number
  clipWidth: number
  pixelsPerSecond: number
  active: boolean
  /** Hides the dot, fading it in when it's shown, rather than unmounting it, which would skip the fade. */
  hidden?: boolean
  snap: (time: number) => number
  title: string
  onGrab: () => void
  onMove: (distance: number) => void
  onReset: () => void
}

/** A dot that drags one of a fade's points along the clip. */
export function FadeDot({
  which,
  point,
  distance,
  level,
  edge,
  clipWidth,
  pixelsPerSecond,
  active,
  hidden = false,
  snap,
  title,
  onGrab,
  onMove,
  onReset,
}: Props) {
  const side = SIDES[which]
  const drag = useDrag(
    (e) => {
      onGrab()
      // Where the pointer was and how far in the dot was when it was grabbed.
      return { pointerX: e.clientX, distance }
    },
    (e, dragState) => {
      // Inward is right for a fade-in and left for a fade-out.
      const inward = which === 'start' ? 1 : -1
      const pointTime =
        edge +
        inward * dragState.distance +
        (e.clientX - dragState.pointerX) / pixelsPerSecond
      onMove(inward * ((e.shiftKey ? pointTime : snap(pointTime)) - edge))
    },
  )
  const x = Math.min(
    Math.max(distance * pixelsPerSecond, ENVELOPE_INSET_PX),
    clipWidth - ENVELOPE_INSET_PX,
  )

  return (
    <div
      className={clsx(
        'absolute z-30 flex size-4 cursor-ew-resize items-center justify-center transition-opacity',
        hidden && 'pointer-events-none opacity-0',
        !hidden && !active && 'opacity-0 group-hover:opacity-100',
      )}
      style={{
        [side]: x,
        // The top dot rides the volume line; the bottom one sits at silence, on the 2px border.
        top: levelTop(point === 'full' ? level : 0),
        translate: `${which === 'start' ? '-50%' : '50%'} -50%`,
      }}
      title={title}
      data-testid={`fade-${which}${point === 'silent' ? '-silent' : ''}`}
      data-distance={distance}
      {...drag}
      onDoubleClick={onReset}
    >
      <div className="size-2.5 rounded-full bg-white shadow" />
    </div>
  )
}
