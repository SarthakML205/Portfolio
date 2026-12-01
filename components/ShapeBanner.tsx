export function ShapeBanner() {
  return (
    <svg className="shape-banner" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="shape-dots" width="34" height="34" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.2" r="1.15" fill="var(--shape-dim)" />
        </pattern>
      </defs>
      <rect className="shape-drift" x="-80" y="-80" width="1680" height="980" fill="url(#shape-dots)" />
      <g className="shape-spin">
        <circle cx="1080" cy="360" r="214" fill="none" stroke="var(--shape)" strokeWidth="1.25" />
        <circle cx="1080" cy="146" r="7" fill="var(--shape)" />
      </g>
      <g className="shape-spin-rev">
        <rect x="930" y="210" width="300" height="300" fill="none" stroke="var(--shape-line)" strokeWidth="1.25" />
      </g>
      <g className="shape-spin-slow">
        <circle cx="1080" cy="360" r="96" fill="none" stroke="var(--shape-dim)" strokeWidth="1.25" />
        <circle cx="1176" cy="360" r="4.5" fill="var(--shape)" />
      </g>
      <g className="shape-glide">
        <polygon points="1268,548 1324,644 1212,644" fill="none" stroke="var(--shape)" strokeWidth="1.25" />
        <circle cx="1268" cy="612" r="3" fill="var(--shape)" />
      </g>
      <g className="shape-glide-late">
        <rect x="1188" y="96" width="64" height="64" fill="none" stroke="var(--shape-line)" strokeWidth="1.25" transform="rotate(45 1220 128)" />
      </g>
    </svg>
  )
}
