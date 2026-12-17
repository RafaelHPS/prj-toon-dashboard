import { getTierColor } from '@/utils/rank.util'

interface TierEmblemProps {
  tier: string | undefined
  size?: number
}

/** Shield emblem tinted with the tier color (decorative; the tier name is always shown as text). */
export function TierEmblem({ tier, size = 30 }: TierEmblemProps): React.JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      style={{ color: getTierColor(tier), flex: 'none' }}
    >
      <path
        d="M16 3 27 8v8c0 7-5 11-11 13C10 27 5 23 5 16V8z"
        fill="currentColor"
        fillOpacity=".16"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M16 10l3.5 5.5L16 21l-3.5-5.5z" fill="currentColor" />
    </svg>
  )
}
