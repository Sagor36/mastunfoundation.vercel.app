interface MastulLogoProps {
  inverted?: boolean;
  compact?: boolean;
}

export function MastulLogo({ inverted = false, compact = false }: MastulLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={compact ? 30 : 34}
        height={compact ? 30 : 34}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="8"
          fill={inverted ? '#FFFFFF' : '#0B70B8'}
        />
        <path
          d="M20 7L29 24H11L20 7Z"
          fill={inverted ? '#0B70B8' : '#FFFFFF'}
          fillOpacity="0.92"
        />
        <path
          d="M11 27.5C14 25.8 17 25.8 20 27.5C23 29.2 26 29.2 29 27.5"
          stroke={inverted ? '#F97316' : '#FACC15'}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
      <div className="leading-none">
        <div
          className={`font-extrabold tracking-tight ${
            compact ? 'text-lg' : 'text-xl'
          } ${inverted ? 'text-white' : 'text-[#0B70B8]'}`}
        >
          MASTUN
        </div>
        <div
          className={`text-[10px] font-semibold tracking-[0.18em] uppercase ${
            inverted ? 'text-sky-200' : 'text-slate-600'
          }`}
        >
          Foundation
        </div>
      </div>
    </div>
  );
}
