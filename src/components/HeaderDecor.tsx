/** Round brass inn emblem: crossed fork and knife between laurel branches. */
export function Emblem({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className={`text-brass drop-shadow-[0_2px_3px_rgb(0_0_0/0.5)] ${className}`}
    >
      <circle cx="32" cy="32" r="30" fill="#2e1d10" />
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeDasharray="1.5 2.2"
      />

      {/* laurel branches */}
      <g fill="currentColor" opacity="0.85">
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <ellipse
              cx={17 + i * 1.2}
              cy={44 - i * 6}
              rx="1.6"
              ry="3.4"
              transform={`rotate(${-35 + i * 12} ${17 + i * 1.2} ${44 - i * 6})`}
            />
            <ellipse
              cx={47 - i * 1.2}
              cy={44 - i * 6}
              rx="1.6"
              ry="3.4"
              transform={`rotate(${35 - i * 12} ${47 - i * 1.2} ${44 - i * 6})`}
            />
          </g>
        ))}
      </g>

      {/* knife */}
      <g transform="rotate(35 32 32)" fill="currentColor">
        <path d="M32 14c2.6 1.8 3 8 1.4 15h-2.8z" />
        <rect x="30.4" y="29" width="3.2" height="17" rx="1.6" />
      </g>
      {/* fork */}
      <g
        transform="rotate(-35 32 32)"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        <path d="M28.5 14v7M31 14v7M33.5 14v7M36 14v7" strokeWidth="1.3" />
        <path d="M28.5 21q3.75 5 7.5 0" strokeWidth="1.6" />
        <path d="M32 24v22" strokeWidth="3.2" />
      </g>
    </svg>
  )
}

/**
 * Bottom edge of the header: a double brass line like the rule on a printed menu
 * (thicker on top, thinner below) and a shadow that makes the board "hang" over the content.
 */
export function BrassRule() {
  return (
    <div
      aria-hidden
      className="bg-wood-dark shadow-[0_8px_16px_rgb(0_0_0/0.45)]"
    >
      <div className="bg-brass/80 h-0.5" />
      <div className="bg-brass/40 mt-0.5 h-px" />
      <div className="h-0.5" />
    </div>
  )
}
