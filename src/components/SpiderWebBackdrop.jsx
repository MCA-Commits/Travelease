import './SpiderWebBackdrop.css'

const PARTICLES = [
  { id: 1, left: '6%', size: 3, duration: '15s', delay: '0s', tone: 'red' },
  { id: 2, left: '12%', size: 2, duration: '19s', delay: '-4s', tone: 'silver' },
  { id: 3, left: '19%', size: 4, duration: '22s', delay: '-9s', tone: 'red' },
  { id: 4, left: '26%', size: 2, duration: '16s', delay: '-2s', tone: 'silver' },
  { id: 5, left: '34%', size: 3, duration: '21s', delay: '-11s', tone: 'red' },
  { id: 6, left: '42%', size: 2, duration: '17s', delay: '-6s', tone: 'silver' },
  { id: 7, left: '51%', size: 3, duration: '24s', delay: '-14s', tone: 'red' },
  { id: 8, left: '59%', size: 2, duration: '18s', delay: '-3s', tone: 'silver' },
  { id: 9, left: '67%', size: 4, duration: '20s', delay: '-8s', tone: 'red' },
  { id: 10, left: '74%', size: 2, duration: '15s', delay: '-12s', tone: 'silver' },
  { id: 11, left: '82%', size: 3, duration: '23s', delay: '-5s', tone: 'red' },
  { id: 12, left: '89%', size: 2, duration: '17s', delay: '-10s', tone: 'silver' },
  { id: 13, left: '94%', size: 3, duration: '21s', delay: '-7s', tone: 'red' },
  { id: 14, left: '29%', size: 2, duration: '25s', delay: '-16s', tone: 'red' },
  { id: 15, left: '63%', size: 2, duration: '19s', delay: '-1s', tone: 'silver' },
  { id: 16, left: '47%', size: 3, duration: '26s', delay: '-13s', tone: 'silver' },
]

function StylizedSpider({ scale = 1 }) {
  return (
    <g transform={`scale(${scale})`} className="spider-glyph">
      {/* Subtle crimson aura */}
      <circle cx="0" cy="0" r="11" fill="rgba(229, 9, 20, 0.16)" />
      {/* Sleek geometric legs */}
      <path
        d="M -2 -2 L -8 -7 L -12 -5 M -2 0 L -9 -1 L -13 2 M -2 2 L -8 6 L -12 9 M -1 3 L -6 9 L -8 13
           M 2 -2 L 8 -7 L 12 -5 M 2 0 L 9 -1 L 13 2 M 2 2 L 8 6 L 12 9 M 1 3 L 6 9 L 8 13"
        fill="none"
        stroke="#E50914"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="spider-legs"
      />
      {/* Minimalist body */}
      <ellipse cx="0" cy="3.2" rx="3.2" ry="4.2" fill="#0B0B0B" stroke="#E50914" strokeWidth="1.1" />
      <circle cx="0" cy="-2.2" r="2.2" fill="#16161A" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="0.8" />
      <circle cx="0" cy="3.2" r="1.2" fill="#E50914" />
    </g>
  )
}

export default function SpiderWebBackdrop() {
  return (
    <div className="spider-backdrop" aria-hidden="true">
      {/* Ambient crimson radial glows */}
      <div className="backdrop-glow backdrop-glow--top" />
      <div className="backdrop-glow backdrop-glow--bottom" />

      {/* Architectural Top-Left & Top-Right Animated Geometric Webs */}
      <svg
        className="web-canvas"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="silkRed" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E50914" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#8B0000" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="silkSilver" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="60%" stopColor="#E50914" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#8B0000" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Top-Left Corner Radial & Spiral Web */}
        <g className="web-cluster web-cluster--left">
          <path d="M 0 0 L 420 95" className="web-strand" />
          <path d="M 0 0 L 365 245" className="web-strand" />
          <path d="M 0 0 L 250 375" className="web-strand" />
          <path d="M 0 0 L 105 450" className="web-strand" />
          <path d="M 0 0 L 460 15" className="web-strand" />

          {/* Concentric curved silk arcs */}
          <path
            d="M 115 4 Q 102 48 92 78 Q 62 96 26 112"
            className="web-ring"
          />
          <path
            d="M 215 8 Q 192 78 168 135 Q 112 168 48 205"
            className="web-ring web-ring--pulse"
          />
          <path
            id="web-track-left"
            d="M 325 12 Q 285 110 245 190 Q 170 250 72 315"
            className="web-ring web-ring--crimson"
          />
          <path
            d="M 435 16 Q 385 142 330 250 Q 225 330 98 415"
            className="web-ring"
          />
        </g>

        {/* Top-Right Corner Radial & Spiral Web */}
        <g className="web-cluster web-cluster--right">
          <path d="M 1440 0 L 1005 110" className="web-strand" />
          <path d="M 1440 0 L 1075 265" className="web-strand" />
          <path d="M 1440 0 L 1195 390" className="web-strand" />
          <path d="M 1440 0 L 1335 465" className="web-strand" />
          <path d="M 1440 0 L 965 20" className="web-strand" />

          <path
            d="M 1315 8 Q 1330 56 1345 92 Q 1378 108 1412 128"
            className="web-ring"
          />
          <path
            id="web-track-right"
            d="M 1195 14 Q 1218 98 1245 170 Q 1310 215 1380 272"
            className="web-ring web-ring--crimson"
          />
          <path
            d="M 1065 20 Q 1098 135 1145 235 Q 1240 310 1355 395"
            className="web-ring web-ring--pulse"
          />
        </g>

        {/* Long Diagonal Horizon Silk Thread */}
        <path
          id="web-track-sweep"
          d="M -40 720 Q 420 620 760 695 T 1480 610"
          className="web-strand web-strand--horizon"
        />
        <path
          d="M 1480 780 Q 1020 710 640 775 T -40 835"
          className="web-strand web-strand--horizon-subtle"
        />

        {/* Animated Crawling Spiders */}
        <g>
          <animateMotion
            dur="17s"
            repeatCount="indefinite"
            rotate="auto"
            keyPoints="0;1;0"
            keyTimes="0;0.5;1"
            calcMode="linear"
          >
            <mpath href="#web-track-left" />
          </animateMotion>
          <StylizedSpider scale={0.85} />
        </g>

        <g>
          <animateMotion
            dur="21s"
            begin="-6s"
            repeatCount="indefinite"
            rotate="auto"
            keyPoints="1;0;1"
            keyTimes="0;0.5;1"
            calcMode="linear"
          >
            <mpath href="#web-track-right" />
          </animateMotion>
          <StylizedSpider scale={0.8} />
        </g>

        <g>
          <animateMotion
            dur="28s"
            begin="-9s"
            repeatCount="indefinite"
            rotate="auto"
            calcMode="linear"
          >
            <mpath href="#web-track-sweep" />
          </animateMotion>
          <StylizedSpider scale={0.72} />
        </g>
      </svg>

      {/* Subtle Floating Particles */}
      <div className="floating-particles">
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            className={`particle particle--${p.tone}`}
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
    </div>
  )
}

