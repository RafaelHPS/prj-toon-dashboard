interface BrandLogoProps {
  isCompact?: boolean
}

/** Hexagon mark + wordmark. The link around it carries the accessible name. */
export function BrandLogo({ isCompact = false }: BrandLogoProps): React.JSX.Element {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      {!isCompact && (
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <path
            d="M16 2 28 9v14L16 30 4 23V9z"
            fill="var(--color-surface)"
            stroke="var(--color-gold)"
            strokeWidth="2"
          />
          <path
            d="M10 11h12M16 11v11"
            stroke="var(--color-blue)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span
        className="display"
        style={{ fontSize: isCompact ? 14 : 20, fontWeight: 700, letterSpacing: '.04em' }}
      >
        TOON <span style={{ color: 'var(--color-gold)' }}>DASHBOARD</span>
      </span>
    </span>
  )
}
