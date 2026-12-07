interface WahjLogoProps {
  variant?: 'light' | 'dark';
  showFullTitle?: boolean;
  className?: string;
}

export function WahjLogo({
  variant = 'dark',
  showFullTitle = false,
  className = '',
}: WahjLogoProps) {
  const strokeColor = variant === 'dark' ? '#FFFFFF' : '#061B4E';
  const accentColor = variant === 'dark' ? '#F2C14E' : '#D99B16';

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="36"
        height="30"
        viewBox="0 0 46 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Interlocking geometric W ribbons */}
        <path
          d="M5 10L12.2 29.5L19.5 14.5L26.8 29.5L35 9.5"
          stroke={strokeColor}
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 14.5L24.2 24.5"
          stroke={accentColor}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Three rising spark squares */}
        <rect
          x="33.5"
          y="3.5"
          width="4.2"
          height="4.2"
          rx="0.9"
          transform="rotate(-12 33.5 3.5)"
          fill={accentColor}
        />
        <rect
          x="39.2"
          y="1.2"
          width="3.6"
          height="3.6"
          rx="0.8"
          transform="rotate(8 39.2 1.2)"
          fill={accentColor}
        />
        <rect
          x="40.2"
          y="6.8"
          width="3.1"
          height="3.1"
          rx="0.7"
          transform="rotate(-6 40.2 6.8)"
          fill={accentColor}
        />
      </svg>

      {showFullTitle ? (
        <span className="flex flex-col text-right leading-tight">
          <span
            className={`font-display text-lg font-bold tracking-tight ${
              variant === 'dark' ? 'text-white' : 'text-[#061B4E]'
            }`}
          >
            وهج التقنية الحديثة
          </span>
          <span
            dir="ltr"
            className={`font-mono text-[10px] tracking-[0.16em] uppercase ${
              variant === 'dark' ? 'text-[#F2C14E]' : 'text-[#9A6B06]'
            }`}
          >
            WAHJ MODERN TECHNOLOGY
          </span>
        </span>
      ) : (
        <span
          className={`font-display text-lg font-bold tracking-tight ${
            variant === 'dark' ? 'text-white' : 'text-[#061B4E]'
          }`}
        >
          وهج التقنية الحديثة
        </span>
      )}
    </span>
  );
}
