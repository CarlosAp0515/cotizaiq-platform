interface LogoProps {
  compact?: boolean;
}

export function CotizaLogo({ compact = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${
          compact ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl'
        } flex shrink-0 items-center justify-center bg-forest shadow-soft`}
      >
        <svg
          width={compact ? 19 : 24}
          height={compact ? 19 : 24}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 11.5H23L21.1 21.2C20.8 22.7 19.5 23.8 18 23.8H10C8.5 23.8 7.2 22.7 6.9 21.2L5 11.5Z"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 11.5L13 6.2M18.5 11.5L15 6.2"
            stroke="#C8F36A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M10.5 18.2L13.2 15.6L15.2 17.5L18.2 14.3"
            stroke="#C8F36A"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div>
        <span
          className={`${
            compact ? 'text-base' : 'text-lg'
          } block font-extrabold tracking-tight text-forest`}
        >
          Cotiza<span className="text-brand">IQ</span>
        </span>
        <span className="block text-[11px] font-medium leading-tight text-ink-secondary">
          Mercado inteligente
        </span>
      </div>
    </div>
  );
}
