import { clsx } from 'clsx'
import type { ComponentProps } from 'react'

// Variants own every class they set, so a className passed in never has to win a conflict with them.
const VARIANTS = {
  // Pressed toggle buttons keep the colour their className gives them on hover.
  default:
    'border-control-line bg-control text-control-fg enabled:hover:bg-control-hover enabled:not-aria-pressed:hover:text-white enabled:active:bg-control',
  primary:
    'border-accent bg-accent font-semibold text-on-accent enabled:active:brightness-85',
  danger:
    'border-control-line bg-control text-control-fg enabled:hover:border-danger enabled:hover:bg-control-hover enabled:hover:text-danger enabled:active:bg-control',
}

type Props = {
  variant?: keyof typeof VARIANTS
} & ComponentProps<'button'>

export function Button({ variant = 'default', className, ...props }: Props) {
  return (
    // A fixed height, so buttons line up whether they hold text, an icon or both.
    <button
      type="button"
      className={clsx(
        'inline-flex h-6.5 cursor-pointer items-center justify-center gap-1.5 rounded-md border px-2.5 enabled:active:scale-95 disabled:cursor-default disabled:opacity-40',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  )
}
