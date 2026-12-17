type LogoProps = {
  size?: number
  showText?: boolean
  variant?: 'dark' | 'light'
}

export default function Logo({ size = 48, showText = true, variant = 'dark' }: LogoProps) {
  const shell = variant === 'light' ? '#f4f5f7' : '#16181d'
  const chevron = variant === 'light' ? '#f4f5f7' : '#16181d'
  return (
    <span className={`logo-wrap${variant === 'light' ? ' logo-on-black' : ''}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        role="img"
        aria-label="Garage Auto Racing — Depuis 1979"
      >
        {/* Écusson */}
        <path
          d="M50 4 L92 16 V52 C92 74 74 89 50 96 C26 89 8 74 8 52 V16 Z"
          fill="none"
          stroke={shell}
          strokeWidth="4"
        />
        <path
          d="M50 12 L84 21.5 V51.5 C84 69 69.5 81.5 50 88 C30.5 81.5 16 69 16 51.5 V21.5 Z"
          fill="none"
          stroke="#a8842c"
          strokeWidth="1.5"
        />
        {/* Bande racing centrale */}
        <path d="M46 24 H54 L54 70 L50 74 L46 70 Z" fill="#C8102E" />
        {/* Chevrons vitesse */}
        <path d="M30 40 L40 50 L30 60" fill="none" stroke={chevron} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M70 40 L60 50 L70 60" fill="none" stroke={chevron} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Sigle GAR */}
        <text
          x="50"
          y="34"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="13"
          fontWeight="700"
          fill={shell}
          letterSpacing="1"
        >
          GAR
        </text>
        {/* Depuis 1979 dans l'écusson */}
        <text
          x="50"
          y="85"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="8.5"
          fill="#a8842c"
          letterSpacing="0.5"
        >
          1979
        </text>
      </svg>
      {showText && (
        <span className="logo-text">
          <strong>Garage Auto Racing</strong>
          <small>Depuis 1979 — La Penne-sur-Huveaune</small>
        </span>
      )}
    </span>
  )
}
