import { clsx } from 'clsx'
import { useEffect, useRef, useState, type RefObject } from 'react'

import { followVideo, type Box } from '../lib/glow'

type Props = {
  videoRef: RefObject<HTMLVideoElement | null>
  visible: boolean
}

/** An ambient glow behind the video: each frame, shrunk onto a canvas and blurred. */
export function Glow({ videoRef, visible }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [box, setBox] = useState<Box | null>(null)

  useEffect(() => {
    const video = videoRef.current
    const context = canvasRef.current?.getContext('2d')
    if (video && context) {
      return followVideo(video, context, setBox)
    }
  }, [videoRef])

  return (
    // Placed over the video's box, so the glow comes from behind its edges.
    <canvas
      ref={canvasRef}
      style={box ?? undefined}
      className={clsx(
        'pointer-events-none absolute scale-105 blur-3xl saturate-150 transition-opacity',
        visible ? 'opacity-60' : 'opacity-0',
      )}
      width={0}
      height={0}
      aria-hidden
    />
  )
}
