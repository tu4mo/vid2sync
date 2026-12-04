import { useRef, useState } from 'react'

import {
  TRACK_KINDS,
  moveClip,
  syncClips,
  syncOffsetOf,
  type Clip,
  type ClipEdit,
  type TrackKind,
} from '../../../lib/clip'
import { EDGE_PX } from '../../../lib/layout'

type Props = {
  video: Clip | null
  audio: Clip | null
  /** The scroll viewport's width, in px. */
  viewport: number
  onEdit: (kind: TrackKind, edit: ClipEdit) => void
}

/**
 * Shows the sync offset (see `syncOffsetOf`), centred in the scrolled-into-view part of the lane. Trimming doesn't change it.
 * Clicking the label lets you type it.
 */
export function SyncLane({ video, audio, viewport, onEdit }: Props) {
  const [editing, setEditing] = useState<{
    draft: string
    original: number
  } | null>(null)
  const cancelled = useRef(false)
  const syncOffset = syncOffsetOf({ video, audio })

  if (!video || !audio || syncOffset === null) {
    return <div />
  }

  /** Sets the sync offset, and returns it as clamped, for the field to show. */
  function applySync(target: number) {
    const current = { video, audio }
    const next = syncClips(current, target)
    // One edit per clip that moved: the audio, and the video when the audio can't go before 0:00.
    for (const kind of TRACK_KINDS) {
      const offset = next[kind]?.offset
      if (offset !== undefined && next[kind] !== current[kind]) {
        onEdit(kind, (clip) => moveClip(clip, offset))
      }
    }
    return syncOffsetOf(next) ?? target
  }

  /** Steps the typed sync offset by `ms` live, so you can hear the change. */
  function step(ms: number) {
    if (!editing || syncOffset === null) {
      return
    }
    const current = Number(editing.draft)
    const from = Number.isFinite(current) ? Math.round(current) : syncOffset
    setEditing({ ...editing, draft: String(applySync(from + ms)) })
  }

  return (
    <div className="pointer-events-none relative">
      {/* Sticky, not placed from `scrollLeft`, which lags the scroll by a frame. The outer box spans the padding too, so the label centres in the whole viewport; sticky offsets count from inside the padding, so it's taken back off. */}
      <div
        className="absolute inset-y-0"
        style={{ left: -EDGE_PX, right: -EDGE_PX }}
      >
        <div
          className="sticky flex h-full items-center justify-center"
          style={{ left: -EDGE_PX, width: viewport }}
        >
          <div
            className="pointer-events-auto flex items-center gap-1 rounded-md bg-panel px-1 text-xs font-semibold text-accent tabular-nums"
            role="group"
            aria-label="Sync offset"
            // Keep the timeline from scrubbing (and deselecting) under the label.
            onPointerDown={(e) => e.stopPropagation()}
          >
            {editing ? (
              <>
                <input
                  className="field-sizing-content h-5 min-w-[4ch] rounded-md border border-accent bg-bg px-1 text-right outline-none not-supports-[field-sizing:content]:w-16"
                  aria-label="Audio offset (ms)"
                  inputMode="numeric"
                  // oxlint-disable-next-line jsx-a11y/no-autofocus -- the field opens on a click, to be typed in
                  autoFocus
                  value={editing.draft}
                  onFocus={(e) => e.currentTarget.select()}
                  onChange={(e) =>
                    setEditing({ ...editing, draft: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur()
                    } else if (e.key === 'Escape') {
                      cancelled.current = true
                      applySync(editing.original)
                      e.currentTarget.blur()
                    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                      e.preventDefault()
                      step(
                        (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1),
                      )
                    }
                  }}
                  onBlur={() => {
                    const ms = Number(editing.draft)
                    if (
                      !cancelled.current &&
                      editing.draft.trim() !== '' &&
                      Number.isFinite(ms)
                    ) {
                      applySync(Math.round(ms))
                    }
                    cancelled.current = false
                    setEditing(null)
                  }}
                />
                ms
              </>
            ) : (
              <button
                type="button"
                className="cursor-pointer rounded-md px-0.5 py-1 whitespace-nowrap [text-box:trim-both_cap_alphabetic] hover:underline"
                title="Click to edit in ms (positive puts the video ahead of the audio)"
                onClick={() =>
                  setEditing({
                    draft: String(syncOffset),
                    original: syncOffset,
                  })
                }
              >
                {syncOffset === 0
                  ? 'In sync'
                  : `${Math.abs(syncOffset)} ms ${syncOffset > 0 ? 'ahead of' : 'behind'} audio`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
