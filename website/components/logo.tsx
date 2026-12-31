import type { SVGProps } from 'react';

/**
 * Olenro "broken-ring O" mark, drawn without the dark background tile so it
 * works on any surface. Derived from assets/brand/olenro-logo.svg.
 */
export function LogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 1024 1024"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...props}
    >
      <circle
        cx="512"
        cy="512"
        r="278"
        stroke="currentColor"
        strokeWidth="116"
        strokeLinecap="round"
        strokeDasharray="1320 430"
        transform="rotate(-42 512 512)"
      />
      <path
        d="M666 232H812V378"
        stroke="#22D3EE"
        strokeWidth="92"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-semibold">
      <LogoMark className="size-6 text-fd-foreground" />
      <span className="text-lg tracking-tight">Olenro</span>
    </span>
  );
}
