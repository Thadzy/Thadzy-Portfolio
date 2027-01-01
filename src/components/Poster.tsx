import type { ReactNode } from 'react'
import type { Field, Project } from '../data/projects'

// Drawings that stand in until a real picture or video is added. Each one shows the idea of the project.
const range = (count: number) => Array.from({ length: count }, (_, i) => i)
const random = (seed: number) => {
  const x = Math.sin(seed * 127.1) * 43758.5453
  return x - Math.floor(x)
}

// The timing of the gait: one row for each leg, one bar for each push on the floor
function GaitChart() {
  return (
    <>
      {range(6).map((leg) => range(5).map((k) => {
        const second = leg % 2
        return <rect key={`${leg}-${k}`} x={-50 + k * 184 + second * 92} y={57 + leg * 42} width="88" height="34" rx="17" className={second ? 'fill-soft' : 'fill-strong'} />
      }))}
      <rect x="452" y="40" width="7" height="282" rx="3.5" className="fill-tint" />
    </>
  )
}

// A warehouse map with one planned route
function FleetMap() {
  const at = (column: number, row: number) => [60 + column * 104, 60 + row * 80]
  const route = [[0, 3], [1, 3], [1, 2], [2, 2], [3, 2], [3, 1], [4, 1], [4, 0], [5, 0]].map(([c, r]) => at(c, r))
  return (
    <>
      <g className="line-soft" strokeWidth="3">
        {range(4).map((r) => <line key={r} x1="60" x2="580" y1={60 + r * 80} y2={60 + r * 80} />)}
        {range(6).map((c) => <line key={c} x1={60 + c * 104} x2={60 + c * 104} y1="60" y2="300" />)}
      </g>
      {range(24).map((i) => <circle key={i} cx={at(i % 6, 0)[0]} cy={at(0, Math.floor(i / 6))[1]} r="10" className="fill-ink line-soft" strokeWidth="3" />)}
      <polyline points={route.join(' ')} className="line-strong" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
      {[at(3, 2), at(5, 2), at(1, 0)].map(([x, y], i) => <rect key={i} x={x - 25} y={y - 25} width="50" height="50" rx="13" className={i ? 'fill-tint' : 'fill-strong line-ink'} strokeWidth="6" />)}
    </>
  )
}

// One arm swinging between four stations
function ArmSweep() {
  const end = (degrees: number, r: number) => [320 + r * Math.cos((degrees * Math.PI) / 180), 330 - r * Math.sin((degrees * Math.PI) / 180)]
  return (
    <>
      {range(25).map((i) => {
        const [x, y] = end(165 - i * 5, 262)
        return <line key={i} x1="320" y1="330" x2={x} y2={y} className={i === 24 ? 'line-strong' : 'line-soft'} strokeWidth={i === 24 ? 12 : 3} strokeLinecap="round" opacity={i === 24 ? 1 : 0.12 + i * 0.025} />
      })}
      {[165, 125, 85, 45].map((a) => {
        const [x, y] = end(a, 262)
        return <circle key={a} cx={x} cy={y} r="30" className={a === 45 ? 'fill-strong' : 'fill-ink line-tint'} strokeWidth="6" />
      })}
      <circle cx="320" cy="330" r="40" className="fill-tint" />
    </>
  )
}

// A subtraction worked out by hand, with the step that matters marked
function Worksheet() {
  return (
    <g className="digits" textAnchor="end">
      <rect x="374" y="30" width="86" height="106" rx="18" className="line-strong" strokeWidth="6" />
      <text x="520" y="122">52</text>
      <text x="520" y="226">37</text>
      <rect x="262" y="178" width="52" height="11" rx="5.5" className="fill-tint" />
      <rect x="256" y="246" width="276" height="7" rx="3.5" className="fill-tint" />
      <text x="520" y="350" className="fill-strong">15</text>
    </g>
  )
}

// The 60 test plots: bright was flagged, pale went to a person, dark was cleared automatically
function Plots() {
  const order = range(60).sort((a, b) => random(a + 3) - random(b + 3))
  return range(60).map((i) => {
    const place = order.indexOf(i)
    return <rect key={i} x={44 + (i % 10) * 56} y={16 + Math.floor(i / 10) * 56} width="48" height="48" rx={5 + random(i) * 15} className={place < 9 ? 'fill-strong' : place < 28 ? 'fill-soft' : 'fill-dim'} />
  })
}

// Fertilizer granules, separated by colour
function Granules() {
  const placed: { x: number; y: number; r: number; tone: string }[] = []
  for (let i = 0; i < 900 && placed.length < 88; i++) {
    const r = 15 + random(i + 0.5) * 16
    const x = random(i + 0.1) * 640
    const y = random(i + 0.3) * 360
    if (placed.every((p) => Math.hypot(p.x - x, p.y - y) > p.r + r + 3)) placed.push({ x, y, r, tone: ['strong', 'soft', 'tint'][placed.length % 3] })
  }
  return placed.map((p) => (
    <g key={`${p.x}`}>
      <circle cx={p.x} cy={p.y} r={p.r} className={`fill-${p.tone}`} opacity="0.34" />
      <circle cx={p.x} cy={p.y} r={p.r - 2} className={`line-${p.tone}`} strokeWidth="4" />
    </g>
  ))
}

const drawings: Record<string, () => ReactNode> = {
  'hexapod-locomotion': GaitChart,
  'warehouse-fleet-control': FleetMap,
  'pick-and-place-robot': ArmSweep,
  'numpath-ai': Worksheet,
  forestrix: Plots,
  npksense: Granules,
}

// Every other project gets the drawing of its field
const fieldDrawings: Record<Field, () => ReactNode> = {
  robotics: () => range(7).map((i) => <circle key={i} cx="320" cy="390" r={70 + i * 50} className={i === 4 ? 'line-strong' : 'line-soft'} strokeWidth={i === 4 ? 9 : 3} strokeDasharray={i === 4 ? '420 2000' : undefined} transform={`rotate(${200 + i * 9} 320 390)`} />),
  vision: () => (
    <>
      {range(6).map((i) => <rect key={i} x={120 + i * 34} y={30 + i * 25} width={400 - i * 68} height={300 - i * 50} rx="10" className="line-soft" strokeWidth="3" opacity={0.3 + i * 0.12} />)}
      <path d="M120 100V30h90M430 30h90v70M520 260v70h-90M210 330h-90v-70" className="line-strong" strokeWidth="9" />
      <circle cx="320" cy="180" r="14" className="fill-strong" />
    </>
  ),
  software: () => range(5).map((i) => <rect key={i} x={70 + i * 52} y={34 + i * 34} width="300" height="168" rx="16" className={i === 4 ? 'fill-strong' : 'fill-dim line-soft'} strokeWidth="3" />),
  simulation: () => range(7).map((i) => <path key={i} d={`M40 330Q${170 + i * 32} ${-250 + i * 62} ${300 + i * 50} 330`} className={i === 6 ? 'line-strong' : 'line-soft'} strokeWidth={i === 6 ? 9 : 3} strokeLinecap="round" opacity={i === 6 ? 1 : 0.35 + i * 0.1} />),
}

export function Poster({ project, flip }: { project: Project; flip: boolean }) {
  const Drawing = drawings[project.slug] ?? fieldDrawings[project.field]
  return (
    <svg className={`poster ${project.field}`} viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <g transform={flip && project.slug !== 'numpath-ai' ? 'matrix(-1 0 0 1 640 0)' : undefined}><Drawing /></g>
    </svg>
  )
}
