/** The glow's width in pixels. It's blurred far past its detail, so a few dozen pixels is plenty. */
const GLOW_WIDTH = 32

/** Shrinks the video's current frame onto the canvas. */
function drawFrame(video: HTMLVideoElement, context: CanvasRenderingContext2D) {
  if (!video.videoWidth) {
    return
  }
  const { canvas } = context
  const height = Math.max(
    1,
    Math.round((GLOW_WIDTH * video.videoHeight) / video.videoWidth),
  )
  // Resizing clears the canvas, so only when the shape changes.
  if (canvas.width !== GLOW_WIDTH || canvas.height !== height) {
    canvas.width = GLOW_WIDTH
    canvas.height = height
  }
  context.drawImage(video, 0, 0, GLOW_WIDTH, height)
}

/** Where the video sits in its container, in pixels. */
export type Box = { left: number; top: number; width: number; height: number }

/**
 * Draws each frame the video shows onto the canvas, and reports where the video sits whenever that
 * changes, until the returned function is called.
 */
export function followVideo(
  video: HTMLVideoElement,
  context: CanvasRenderingContext2D,
  onPlace: (box: Box) => void,
) {
  // Called back once for each frame the video shows, whether it's playing or seeking; never while it's still.
  let frameRequest = 0
  function onFrame() {
    drawFrame(video, context)
    frameRequest = video.requestVideoFrameCallback(onFrame)
  }
  function onLoaded() {
    drawFrame(video, context)
  }
  frameRequest = video.requestVideoFrameCallback(onFrame)
  video.addEventListener('loadeddata', onLoaded)
  // The video moves when its container resizes, even if its own size doesn't change.
  const resizeObserver = new ResizeObserver(() =>
    onPlace({
      left: video.offsetLeft,
      top: video.offsetTop,
      width: video.offsetWidth,
      height: video.offsetHeight,
    }),
  )
  resizeObserver.observe(video)
  if (video.parentElement) {
    resizeObserver.observe(video.parentElement)
  }
  return () => {
    resizeObserver.disconnect()
    video.cancelVideoFrameCallback(frameRequest)
    video.removeEventListener('loadeddata', onLoaded)
  }
}
