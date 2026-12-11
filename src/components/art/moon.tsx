"use client";

/** Always a full moon: bright, calm and still, the way people picture a night sky. */
export function Moon() {
  return (
    <span className="moon-disc" style={{ boxShadow: "0 0 40px 10px rgb(215 222 255 / 0.5), 0 0 110px 36px rgb(160 170 255 / 0.18)" }}>
      <svg viewBox="-50 -50 100 100" className="absolute inset-0 size-full">
        <defs>
          <filter id="maria" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
          <filter id="regolith" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="7" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.35  0 0 0 0 0.33  0 0 0 0.55 -0.12" />
          </filter>
          <radialGradient id="limb" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.7" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#3a3a44" stopOpacity="0.38" />
          </radialGradient>
        </defs>
        {/* The dark seas of the near side, roughly where they really are. */}
        <g fill="#8d8b85" opacity="0.62" filter="url(#maria)">
          <ellipse cx="-14" cy="-18" rx="16" ry="13" />
          <ellipse cx="8" cy="-21" rx="9" ry="8" />
          <ellipse cx="17" cy="-5" rx="11" ry="9" />
          <ellipse cx="35" cy="-13" rx="6" ry="5" />
          <ellipse cx="-31" cy="4" rx="13" ry="24" transform="rotate(10 -31 4)" />
          <ellipse cx="-10" cy="19" rx="10" ry="7" />
          <ellipse cx="31" cy="9" rx="7" ry="9" />
          <ellipse cx="21" cy="15" rx="5" ry="5" />
          <ellipse cx="-28" cy="24" rx="5" ry="5" />
          <ellipse cx="2" cy="-2" rx="5" ry="4" />
        </g>
        <rect x="-50" y="-50" width="100" height="100" filter="url(#regolith)" opacity="0.5" />
        {/* Bright young craters: Tycho with its rays, Copernicus, Kepler. */}
        <g stroke="#fff" strokeOpacity="0.16" strokeWidth="0.8">
          <path d="M-6 37 L-30 10 M-6 37 L-2 0 M-6 37 L18 12 M-6 37 L-26 46 M-6 37 L14 46" />
        </g>
        <circle cx="-6" cy="37" r="2.2" fill="#fbfaf5" opacity="0.85" />
        <circle cx="-19" cy="-1" r="1.6" fill="#f4f2ea" opacity="0.7" />
        <circle cx="-33" cy="-3" r="1" fill="#f4f2ea" opacity="0.6" />
        <circle cx="0" cy="0" r="50" fill="url(#limb)" />
      </svg>
    </span>
  );
}
