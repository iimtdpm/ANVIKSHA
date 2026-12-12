// Original illustration: a basalt touchstone (कसौटी) with a gold assay streak, examined under a magnifier.
export function HeroTouchstone({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 360"
      className={className}
      role="img"
      aria-labelledby="hero-ill-title"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="hero-ill-title">
        A dark touchstone with a gold streak across it, examined under a magnifying glass
      </title>
      <defs>
        <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3a40" />
          <stop offset="1" stopColor="#2a2a2e" />
        </linearGradient>
        <linearGradient id="streak" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9a227" stopOpacity="0" />
          <stop offset="0.12" stopColor="#c9a227" />
          <stop offset="0.85" stopColor="#e2c45a" />
          <stop offset="1" stopColor="#c9a227" stopOpacity="0" />
        </linearGradient>
        <clipPath id="lens">
          <circle cx="318" cy="176" r="62" />
        </clipPath>
        <pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.6" fill="#ffffff" opacity="0.06" />
          <circle cx="4" cy="4" r="0.5" fill="#ffffff" opacity="0.04" />
        </pattern>
      </defs>

      {/* ground shadow */}
      <ellipse cx="226" cy="292" rx="182" ry="16" fill="#1b1f3b" opacity="0.10" />

      {/* the stone */}
      <path
        d="M58 214 C 52 170, 84 128, 140 116 L 330 92 C 388 86, 420 118, 424 164 C 428 214, 400 262, 344 272 L 120 290 C 82 292, 62 256, 58 214 Z"
        fill="url(#stone)"
      />
      <path
        d="M58 214 C 52 170, 84 128, 140 116 L 330 92 C 388 86, 420 118, 424 164 C 428 214, 400 262, 344 272 L 120 290 C 82 292, 62 256, 58 214 Z"
        fill="url(#grain)"
      />
      <path
        d="M96 150 C 150 132, 250 118, 360 108"
        stroke="#ffffff"
        strokeOpacity="0.08"
        strokeWidth="2"
        fill="none"
      />

      {/* streaks: three faint test strokes, one bright assay streak */}
      <path
        d="M104 238 C 170 232, 230 226, 300 222"
        stroke="#c9a227"
        strokeOpacity="0.28"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M110 254 C 160 250, 200 247, 250 245"
        stroke="#c9a227"
        strokeOpacity="0.18"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M98 196 C 180 182, 280 170, 392 164"
        stroke="url(#streak)"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />

      {/* magnified view of the streak */}
      <g clipPath="url(#lens)">
        <rect x="250" y="110" width="140" height="140" fill="#2a2a2e" />
        <rect x="250" y="110" width="140" height="140" fill="url(#grain)" />
        <path
          d="M230 186 C 290 176, 340 170, 410 166"
          stroke="#e2c45a"
          strokeWidth="22"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M240 178 C 300 168, 340 163, 400 160"
          stroke="#fff6d0"
          strokeOpacity="0.5"
          strokeWidth="3"
          fill="none"
        />
      </g>

      {/* magnifier */}
      <circle cx="318" cy="176" r="62" fill="none" stroke="#1b1f3b" strokeWidth="10" />
      <circle cx="318" cy="176" r="56" fill="none" stroke="#c9a227" strokeWidth="2" strokeOpacity="0.9" />
      <path d="M362 220 L 418 276" stroke="#1b1f3b" strokeWidth="14" strokeLinecap="round" />
      <path d="M404 262 L 438 296" stroke="#1b1f3b" strokeWidth="22" strokeLinecap="round" />

      {/* small devanagari mark on the stone, the brand watermark */}
      <text
        x="128"
        y="272"
        fontFamily="'Noto Serif Devanagari Variable', serif"
        fontSize="22"
        fill="#c9a227"
        fillOpacity="0.35"
      >
        अ
      </text>
    </svg>
  );
}
