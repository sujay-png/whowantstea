/** Tea-garden hills. The front hill runs into whatever sits below. Stretched, they span any width. */
export function Hills({ stretch, className }: { stretch?: boolean; className?: string }) {
  return (
    <svg
      viewBox={stretch ? "0 40 400 120" : "0 0 400 160"}
      preserveAspectRatio={stretch ? "none" : "xMidYMax slice"}
      aria-hidden
      className={className}
    >
      {!stretch && <circle cx="298" cy="50" r="23" fill="#f6b32f" />}
      <path
        d="M0 104 C45 60 88 58 130 88 C170 48 220 36 262 78 C300 52 350 52 400 92 V160 H0 Z"
        fill="var(--hill-light)"
      />
      <path d="M0 130 C60 88 120 94 170 122 C220 84 300 80 400 124 V160 H0 Z" fill="var(--hill-mid)" />
      <g fill="none" stroke="var(--hill-light)" strokeWidth="2.5" strokeLinecap="round" opacity=".55">
        <path d="M230 108 C270 92 320 94 366 112" />
        <path d="M214 119 C264 102 326 105 384 126" />
        <path d="M30 122 C60 106 96 106 128 117" />
      </g>
      <path d="M0 150 C90 122 200 126 400 148 V161 H0 Z" fill="var(--hill)" />
    </svg>
  );
}
