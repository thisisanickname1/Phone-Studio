const buildings: [number, number, number, number][] = [
  [18, 22, 34, 18],
  [64, 14, 28, 22],
  [112, 20, 36, 18],
  [168, 18, 30, 22],
  [218, 26, 38, 18],
  [278, 18, 32, 24],
  [330, 24, 42, 20],
  [16, 78, 32, 22],
  [62, 72, 36, 20],
  [120, 74, 30, 22],
  [258, 78, 34, 22],
  [314, 82, 38, 22],
  [14, 146, 36, 20],
  [64, 152, 28, 22],
  [318, 152, 36, 22],
  [364, 148, 26, 24],
  [16, 228, 34, 22],
  [62, 238, 30, 20],
  [18, 294, 36, 22],
  [70, 304, 32, 20],
  [16, 366, 38, 22],
  [72, 372, 34, 20],
  [128, 382, 38, 20],
  [324, 374, 36, 22],
];

const campusBuildings: [number, number, number, number][] = [
  [214, 186, 48, 14],
  [248, 206, 18, 42],
  [226, 254, 44, 14],
];

function ExtrudedBlock({
  x,
  y,
  w,
  h,
  depth = 6,
  roof = "#f2ede2",
  side = "#ddd5c5",
  stroke = "#d1c8b6",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  depth?: number;
  roof?: string;
  side?: string;
  stroke?: string;
}) {
  return (
    <g>
      <rect
        x={x + 2}
        y={y + depth + 1}
        width={w}
        height={h}
        rx="2.5"
        fill="#cfc6b5"
        opacity="0.55"
      />
      <rect
        x={x}
        y={y + depth}
        width={w}
        height={h}
        rx="2.2"
        fill={side}
        stroke={stroke}
        strokeWidth="0.6"
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="2.2"
        fill={roof}
        stroke={stroke}
        strokeWidth="0.7"
      />
    </g>
  );
}

const mapLabels = [
  { name: "清水河 Qingshui River", x: 34, y: 27, tone: "water" },
  { name: "学府路 Xuefu Rd.", x: 38, y: 34, tone: "road-up" },
  { name: "东门街 Dongmen St.", x: 29, y: 69, tone: "road-down" },
  { name: "文苑路 Wenyuan Rd.", x: 70, y: 64, tone: "road-up" },
  { name: "人民公园", sub: "People's Park", x: 82, y: 78, tone: "park" },
];

export function SchoolNeighborhood() {
  return (
    <>
      <svg viewBox="0 0 400 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="460" fill="#f2eee6" />

        {/* Urban block shading */}
        <path
          d="M0 0 H400 V138 L0 236Z M0 278 L154 240 L214 390 L0 460Z"
          fill="#ebe6dc"
          opacity="0.65"
        />

        {/* People's Park (lower right, Apple Maps lush green) */}
        <path
          d="M236 334 L388 228 L412 246 V460 H208 L224 352Z"
          fill="#cce7be"
        />
        <path
          d="M256 368 Q318 320 384 300 M284 428 Q326 376 376 356 M324 344 Q338 398 312 454"
          fill="none"
          stroke="#e6f2dc"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <ellipse cx="352" cy="396" rx="22" ry="12" fill="#a8d5f0" opacity="0.85" />

        {/* Qingshui River (diagonal sky blue) */}
        <path
          d="M-20 198 C90 162 210 112 420 26"
          stroke="#c7e4f6"
          strokeWidth="42"
          fill="none"
        />
        <path
          d="M-20 198 C90 162 210 112 420 26"
          stroke="#99cef0"
          strokeWidth="31"
          fill="none"
        />

        {/* S City No. 1 High School Campus */}
        <path
          d="M96 226 L238 158 L312 244 L178 338Z"
          fill="#e2edd8"
          stroke="#c7d9bc"
          strokeWidth="1.2"
        />

        {/* 3D Extruded Neighborhood Buildings */}
        {buildings.map(([x, y, w, h]) => (
          <ExtrudedBlock key={`${x}:${y}`} x={x} y={y} w={w} h={h} />
        ))}

        {/* Campus 3D Teaching Buildings */}
        {campusBuildings.map(([x, y, w, h]) => (
          <ExtrudedBlock
            key={`c:${x}:${y}`}
            x={x}
            y={y}
            w={w}
            h={h}
            depth={7}
            roof="#ebe6da"
            side="#d4cdb9"
            stroke="#c6bea9"
          />
        ))}

        {/* Campus Terracotta Track & Green Football Pitch (angled like Apple Maps) */}
        <g transform="translate(174 252) rotate(-31)">
          <rect
            x="-46"
            y="-26"
            width="92"
            height="52"
            rx="25"
            fill="#d98e7c"
            stroke="#c57b6a"
            strokeWidth="1"
          />
          <rect
            x="-41"
            y="-21"
            width="82"
            height="42"
            rx="20"
            fill="none"
            stroke="#e9b2a4"
            strokeWidth="0.7"
          />
          <rect
            x="-34"
            y="-16"
            width="68"
            height="32"
            rx="4"
            fill="#8ac482"
            stroke="#eef7eb"
            strokeWidth="0.9"
          />
          <line x1="0" y1="-16" x2="0" y2="16" stroke="#eef7eb" strokeWidth="0.9" />
          <circle cx="0" cy="0" r="6" fill="none" stroke="#eef7eb" strokeWidth="0.9" />
          <rect x="-34" y="-8" width="9" height="16" fill="none" stroke="#eef7eb" strokeWidth="0.8" />
          <rect x="25" y="-8" width="9" height="16" fill="none" stroke="#eef7eb" strokeWidth="0.8" />
        </g>

        {/* Small Basketball Courts next to track */}
        <g transform="translate(208 296) rotate(-31)">
          <rect x="-15" y="-9" width="30" height="18" rx="2" fill="#dc9c84" stroke="#f4ece2" strokeWidth="0.7" />
          <line x1="0" y1="-9" x2="0" y2="9" stroke="#f4ece2" strokeWidth="0.7" />
        </g>

        {/* Local White Streets */}
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M-15 96 L395 -10 M-15 154 L166 108 M112 22 L152 130 M258 4 L310 132 M28 242 L134 398 M-10 342 L150 288 M222 152 L284 268"
            stroke="#ddd6c8"
            strokeWidth="10"
          />
          <path
            d="M-15 96 L395 -10 M-15 154 L166 108 M112 22 L152 130 M258 4 L310 132 M28 242 L134 398 M-10 342 L150 288 M222 152 L284 268"
            stroke="#ffffff"
            strokeWidth="7.2"
          />
        </g>

        {/* Main Yellow Apple Maps Avenues */}
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          {/* Xuefu Rd + Dongmen St + Wenyuan Rd */}
          <path
            d="M-20 242 L420 72 M78 202 L222 444 M156 346 L420 176 M174 -15 L368 232"
            stroke="#e0c276"
            strokeWidth="15"
          />
          <path
            d="M-20 242 L420 72 M78 202 L222 444 M156 346 L420 176 M174 -15 L368 232"
            stroke="#fde9ab"
            strokeWidth="11.5"
          />
        </g>

        {/* Park Trees */}
        <g fill="#a4cf96">
          <circle cx="268" cy="360" r="6" />
          <circle cx="294" cy="342" r="5" />
          <circle cx="332" cy="316" r="6" />
          <circle cx="366" cy="296" r="5.5" />
          <circle cx="256" cy="404" r="6" />
          <circle cx="298" cy="412" r="5" />
          <circle cx="364" cy="346" r="6" />
          <circle cx="378" cy="422" r="6.5" />
        </g>
      </svg>
      {mapLabels.map(({ name, sub, x, y, tone }) => (
        <span
          key={name}
          className="map-street-label"
          data-tone={tone}
          style={{ left: `${x}%`, top: `${y}%` }}
          aria-hidden="true"
        >
          {name}
          {sub && <small>{sub}</small>}
        </span>
      ))}
    </>
  );
}
