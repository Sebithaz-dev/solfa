function NoteMark({
  x,
  y,
  scale = 1,
  color = "var(--ink)",
  stemDown = false,
}: {
  x: number;
  y: number;
  scale?: number;
  color?: string;
  stemDown?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        cx="0"
        cy="0"
        rx="9"
        ry="6.6"
        transform="rotate(-20)"
        fill={color}
      />
      {stemDown ? (
        <rect x="-10" y="0" width="3" height="30" rx="1.5" fill={color} />
      ) : (
        <rect x="7" y="-30" width="3" height="30" rx="1.5" fill={color} />
      )}
    </g>
  );
}

function Sparkle({
  x,
  y,
  scale = 1,
  color = "var(--accent-solid)",
  opacity = 1,
}: {
  x: number;
  y: number;
  scale?: number;
  color?: string;
  opacity?: number;
}) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0-10C1.5-4 4-1.5 10 0 4 1.5 1.5 4 0 10-1.5 4-4 1.5-10 0-4-1.5-1.5-4 0-10Z"
      fill={color}
      opacity={opacity}
    />
  );
}

function IllustrationFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 240 150"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export function PracticeIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <IllustrationFrame className={className}>
      <rect
        x="8"
        y="8"
        width="224"
        height="134"
        rx="28"
        fill="var(--accent-soft)"
        opacity="0.6"
      />
      <circle cx="198" cy="38" r="26" fill="var(--accent)" opacity="0.1" />

      <g
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.2"
      >
        <path d="M42 38h156" />
        <path d="M42 48h156" />
        <path d="M42 58h156" />
        <path d="M42 68h156" />
        <path d="M42 78h156" />
      </g>

      <circle cx="116" cy="58" r="20" fill="var(--accent)" opacity="0.14" />
      <NoteMark x={74} y={68} scale={0.82} />
      <NoteMark x={116} y={58} scale={0.9} color="var(--accent-solid)" stemDown />
      <NoteMark x={154} y={68} scale={0.82} stemDown />
      <NoteMark x={186} y={53} scale={0.82} />

      <g fill="none" strokeLinecap="round">
        <path d="M52 102h136" stroke="var(--line)" strokeWidth="3" />
        <path d="M52 102h62" stroke="var(--accent)" strokeWidth="3" />
        <circle
          cx="114"
          cy="102"
          r="6.5"
          fill="var(--surface)"
          stroke="var(--accent)"
          strokeWidth="2.5"
        />
        <path d="M52 119h136" stroke="var(--line)" strokeWidth="3" />
        <path
          d="M52 119h98"
          stroke="var(--accent)"
          strokeWidth="3"
          opacity="0.55"
        />
        <circle
          cx="150"
          cy="119"
          r="6.5"
          fill="var(--surface)"
          stroke="var(--accent)"
          strokeWidth="2.5"
        />
      </g>
    </IllustrationFrame>
  );
}

export function LevelsIllustration({
  className = "",
}: {
  className?: string;
}) {
  const heights = [16, 24, 32, 41, 51, 63, 76, 91];
  return (
    <IllustrationFrame className={className}>
      <rect
        x="8"
        y="8"
        width="224"
        height="134"
        rx="28"
        fill="var(--accent-soft)"
        opacity="0.6"
      />
      <circle cx="198" cy="38" r="28" fill="var(--accent)" opacity="0.1" />

      {heights.map((height, index) => {
        const x = 42 + index * 20;
        const isLast = index === heights.length - 1;
        const isSecondLast = index === heights.length - 2;
        return (
          <rect
            key={height}
            x={x}
            y={120 - height}
            width="14.5"
            height={height}
            rx="7"
            fill={
              isLast
                ? "var(--accent-solid)"
                : isSecondLast
                  ? "var(--accent)"
                  : "var(--surface)"
            }
            fillOpacity={
              isLast ? 1 : isSecondLast ? 0.42 : 0.85
            }
            stroke={
              isLast
                ? "var(--accent-solid)"
                : isSecondLast
                  ? "var(--accent)"
                  : "var(--line)"
            }
            strokeWidth="1.5"
          />
        );
      })}

      <Sparkle x={194} y={28} scale={0.85} />
      <Sparkle x={182} y={42} scale={0.45} opacity={0.65} />
    </IllustrationFrame>
  );
}

export function ReviewIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <IllustrationFrame className={className}>
      <rect
        x="8"
        y="8"
        width="224"
        height="134"
        rx="28"
        fill="var(--accent-soft)"
        opacity="0.6"
      />
      <circle cx="182" cy="40" r="24" fill="var(--accent)" opacity="0.1" />

      <path
        d="M82 106A46 46 0 1 1 158 106"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M158 106l-10-6M158 106l-10 5"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <circle
        cx="120"
        cy="76"
        r="30"
        fill="var(--surface)"
        stroke="var(--line)"
        strokeWidth="2"
      />
      <NoteMark x={117} y={80} scale={0.9} color="var(--accent-solid)" />

      <Sparkle x={58} y={48} scale={0.8} opacity={0.75} />
      <Sparkle x={186} y={108} scale={0.55} opacity={0.6} />
      <circle cx="184" cy="42" r="3" fill="var(--accent)" opacity="0.5" />
    </IllustrationFrame>
  );
}

/** Motivo decorativo de pentagrama para el fondo del encabezado. */
export function HeroStaffBackdrop({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <g
        fill="none"
        stroke="var(--staff)"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.12"
      >
        <path d="M-40 132C90 122 200 118 330 100" />
        <path d="M-40 144C90 134 200 130 330 112" />
        <path d="M-40 156C90 146 200 142 330 124" />
        <path d="M-40 168C90 158 200 154 330 136" />
        <path d="M-40 180C90 170 200 166 330 148" />

        <path d="M1110 278C1240 260 1350 256 1480 246" />
        <path d="M1110 290C1240 272 1350 268 1480 258" />
        <path d="M1110 302C1240 284 1350 280 1480 270" />
        <path d="M1110 314C1240 296 1350 292 1480 282" />
        <path d="M1110 326C1240 308 1350 304 1480 294" />
      </g>

      <g opacity="0.2">
        <NoteMark x={182} y={142} scale={0.85} color="var(--ink)" />
        <NoteMark
          x={226}
          y={128}
          scale={0.85}
          color="var(--accent-solid)"
          stemDown
        />
      </g>
      <g opacity="0.18">
        <NoteMark x={1238} y={288} scale={0.85} color="var(--ink)" />
        <NoteMark
          x={1284}
          y={274}
          scale={0.85}
          color="var(--ink)"
          stemDown
        />
      </g>
    </svg>
  );
}
