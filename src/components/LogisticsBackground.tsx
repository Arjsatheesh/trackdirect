export function LogisticsBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Subtle coordinate dot-grid */}
      <div className="logistics-grid-layer absolute inset-0" />

      {/* Top-right shipping route arcs, parcel nodes & cargo plane silhouette */}
      <svg
        viewBox="0 0 1440 820"
        fill="none"
        preserveAspectRatio="xMidYMin slice"
        className="h-full w-full"
        style={{ color: "var(--brand-accent)" }}
      >
        <defs>
          <radialGradient id="logistics-glow" cx="75%" cy="18%" r="55%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1440" height="820" fill="url(#logistics-glow)" />

        {/* Dashed global transit arcs */}
        <path
          d="M-40 520 C 260 310, 520 420, 760 220 C 980 40, 1210 130, 1480 40"
          stroke="currentColor"
          strokeWidth="2"
          strokeOpacity="0.14"
          strokeDasharray="8 8"
        />
        <path
          d="M60 720 C 380 560, 620 620, 930 390 C 1140 240, 1290 280, 1490 210"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeOpacity="0.1"
          strokeDasharray="6 10"
        />
        <path
          d="M220 120 C 520 40, 820 190, 1180 95"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeOpacity="0.1"
          strokeDasharray="4 8"
        />

        {/* Hub nodes along routes */}
        <g stroke="currentColor" strokeOpacity="0.22" strokeWidth="2">
          <circle cx="265" cy="382" r="6" fill="var(--bg-canvas)" />
          <circle cx="265" cy="382" r="14" strokeOpacity="0.1" />
          <circle cx="760" cy="220" r="7" fill="var(--bg-canvas)" />
          <circle cx="760" cy="220" r="18" strokeOpacity="0.1" />
          <circle cx="1180" cy="95" r="6" fill="var(--bg-canvas)" />
          <circle cx="1180" cy="95" r="15" strokeOpacity="0.1" />
          <circle cx="930" cy="390" r="6" fill="var(--bg-canvas)" />
        </g>

        {/* Isometric parcel cube motif (upper right) */}
        <g
          transform="translate(1160 175)"
          stroke="currentColor"
          strokeWidth="2"
          strokeOpacity="0.14"
          strokeLinejoin="round"
        >
          <polygon points="80,0 160,44 80,88 0,44" fill="currentColor" fillOpacity="0.04" />
          <polygon points="0,44 80,88 80,176 0,132" fill="currentColor" fillOpacity="0.02" />
          <polygon points="160,44 80,88 80,176 160,132" fill="currentColor" fillOpacity="0.06" />
          <line x1="40" y1="22" x2="120" y2="66" strokeOpacity="0.16" />
        </g>

        {/* Secondary parcel outline (lower left) */}
        <g
          transform="translate(80 540)"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeOpacity="0.11"
          strokeLinejoin="round"
        >
          <polygon points="52,0 104,28 52,56 0,28" fill="currentColor" fillOpacity="0.03" />
          <polygon points="0,28 52,56 52,114 0,86" />
          <polygon points="104,28 52,56 52,114 104,86" />
        </g>

        {/* Subtle location pin + directional chevron */}
        <g
          transform="translate(1045 450)"
          stroke="currentColor"
          strokeWidth="2"
          strokeOpacity="0.13"
        >
          <path d="M24 0C10.7 0 0 10.7 0 24c0 17 24 40 24 40s24-23 24-40C48 10.7 37.3 0 24 0Z" fill="currentColor" fillOpacity="0.04" />
          <circle cx="24" cy="24" r="8" />
        </g>
      </svg>
    </div>
  );
}
