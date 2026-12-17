import type { ReactNode } from 'react'

interface ScrollAreaProps {
  /** Accessible name of the scrollable region, e.g. the table it wraps. */
  label: string
  children: ReactNode
}

// Keyboard users must be able to focus a horizontally scrollable region to scroll it
// (axe: scrollable-region-focusable / WCAG 2.1.1).
const FOCUSABLE = 0

/** Horizontal scroll container for wide tables on small screens. */
export function ScrollArea({ label, children }: ScrollAreaProps): React.JSX.Element {
  return (
    <div className="table-scroll" role="region" aria-label={label} tabIndex={FOCUSABLE}>
      {children}
    </div>
  )
}
