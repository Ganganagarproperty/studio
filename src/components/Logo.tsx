import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 40"
      aria-label="Ganganagar Property Logo"
      {...props}
    >
      <defs>
        <linearGradient id="gold-gradient" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
      </defs>
      <text
        x="50%"
        y="50%"
        dy=".35em"
        textAnchor="middle"
        fontFamily="var(--font-playfair-display), serif"
        fontSize="38"
        fontWeight="bold"
        fill="url(#gold-gradient)"
      >
        GP
      </text>
    </svg>
  );
}
