import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ladder, site, type Rung } from '../data'

const N = ladder.length
const STEPS = 4 // hand holds on the rope between one job and the next, at the robot's base size
// Floating specks of light around the rope: left %, top %, seconds per drift, start delay.
const MOTES = [
  [8, 30, 9, 0],
  [86, 24, 11, -4],
  [24, 62, 8, -2],
  [72, 70, 10, -6],
  [94, 46, 12, -1],
  [2, 52, 10, -7],
  [58, 16, 9, -5],
  [38, 82, 11, -3],
  [80, 88, 8, -8],
  [16, 12, 12, -9],
] as const
// Speed lines beside the robot, in hand holds: x, top, bottom.
const STREAKS = [
  [-1.02, -1.7, 0.3],
  [-1.24, -0.3, 1.6],
  [-0.86, 1.0, 2.4],
  [1.02, -1.2, 0.9],
  [1.24, -2.1, -0.3],
  [0.9, 1.3, 2.5],
] as const
const SPARK_ANGLES = [-2.7, -2.0, -1.2, -0.45, 0.5, 2.6]
const clamp = (min: number, v: number, max: number) => Math.min(max, Math.max(min, v))

// The climb: a pinned stage while the section scrolls past. Scroll progress pulls the rope
// down while a robot climbs it in place, so the view "climbs" from the first job (bottom)
// to the current one (top). Each job is a knot on the rope.
export function Ladder({ reduced }: { reduced: boolean }) {
  if (reduced) return <StaticLadder />
  return <ScrollLadder />
}

function ScrollLadder() {
  const sectionRef = useRef<HTMLElement>(null)
  const [pos, setPos] = useState(0) // continuous job position, 0 .. N-1
  const [gap, setGap] = useState(160) // pixels between two jobs, follows the screen size
  // Hand holds the robot uses per job. Fewer holds means a bigger robot: 2 on a desktop
  // (twice the base size), 3 on a tablet, 4 on a phone where the rope column is narrow.
  const [holds, setHolds] = useState(2)
  const [speed, setSpeed] = useState(0) // -1 .. 1, how fast the climb is moving right now

  useEffect(() => {
    // The scroll sets a target; the shown position eases toward it every frame, so the
    // robot keeps moving smoothly even when the mouse wheel scrolls in jumps.
    let target = 0
    let shown = 0
    let frame = 0
    let first = true

    const measure = () => {
      const el = sectionRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const travel = el.offsetHeight - window.innerHeight
      target = clamp(0, -rect.top / travel, 1) * (N - 1)
      const h = window.innerHeight
      const w = window.innerWidth
      setGap(w <= 600 ? clamp(104, h * 0.17, 150) : clamp(120, h * 0.21, 200))
      setHolds(w <= 600 ? STEPS : w <= 1180 ? 3 : 2)
    }
    const tick = () => {
      const d = target - shown
      if (Math.abs(d) < 0.0008) {
        shown = target
        frame = 0
        setSpeed(0)
      } else {
        shown += d * 0.16
        frame = requestAnimationFrame(tick)
        setSpeed(clamp(-1, d * 0.16 * 30, 1))
      }
      setPos(shown)
    }
    const onScroll = () => {
      measure()
      if (first) {
        first = false
        shown = target
        setPos(shown)
      } else if (!frame) {
        frame = requestAnimationFrame(tick)
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  const active = Math.round(pos)
  const rung = ladder[active]

  const jumpTo = (i: number) => {
    const el = sectionRef.current
    if (!el) return
    const travel = el.offsetHeight - window.innerHeight
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (i / (N - 1)) * travel, behavior: 'smooth' })
  }

  // --t runs 0 to 1 over the climb; the CSS blends the theme's two accents with it.
  const stageStyle = {
    '--pos': pos.toFixed(4),
    '--last': N - 1,
    '--R': `${gap}px`,
    '--t': `${((pos / (N - 1)) * 100).toFixed(1)}%`,
  } as CSSProperties

  return (
    <section id="climb" ref={sectionRef} className="climb" style={{ height: `${N * 90 + 60}vh` }}>
      <div className="climb__stage" style={stageStyle}>
        <div className="climb__light" aria-hidden="true" />

        <header className="climb__head">
          <p className="eyebrow">// the climb</p>
          <p className="climb__count">
            level <b>{rung.level}</b> / {String(N).padStart(2, '0')}
          </p>
        </header>

        <p className="climb__year" aria-hidden="true" key={`y${active}`}>
          {rung.year}
        </p>

        <div className="rope">
          <div className="rope__lit" aria-hidden="true" />
          <div className="rope__flow" aria-hidden="true" />
          <div className="rope__track">
            <RopeCord />
            <ol>
              {ladder.map((r, i) => (
                <li
                  key={r.level}
                  className={`rope__job${i === active ? ' is-active' : ''}${i < active ? ' is-done' : ''}`}
                  style={{ '--i': i } as CSSProperties}
                >
                  <button onClick={() => jumpTo(i)} aria-label={`Level ${r.level}: ${r.company}`}>
                    <span className="rope__knot" />
                    <span className="rope__label">{r.short}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="rope__motes" aria-hidden="true">
            {MOTES.map(([x, y, seconds, delay], i) => (
              <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDuration: `${seconds}s`, animationDelay: `${delay}s` }} />
            ))}
          </div>
          <Climber pos={pos} u={gap / holds} holds={holds} speed={speed} />
        </div>

        <article className="scene" key={active} aria-live="polite">
          <SceneCard rung={rung} />
        </article>

        <p className="climb__hint" aria-hidden="true" style={{ opacity: pos > 0.15 ? 0 : 1 }}>
          scroll to climb
        </p>
      </div>
    </section>
  )
}

type Pt = [number, number]

// The rope itself: one twisted strand tile repeated down the whole track.
function RopeCord() {
  return (
    <svg className="rope__cord" aria-hidden="true">
      <defs>
        <pattern id="rope-twist" width="14" height="16" patternUnits="userSpaceOnUse">
          <rect className="rope__base" width="14" height="16" />
          {[-16, 0, 16].map((y) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <path className="rope__shine" d="M0 11 C5 10 9 6 14 0" />
              <path className="rope__groove" d="M0 16 C5 15 9 11 14 5" />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="14" height="100%" rx="5" fill="url(#rope-twist)" />
    </svg>
  )
}

// Where the elbow or knee sits for a limb running from `a` to `b`: on the straight line at
// full stretch (`full`), pushed up to `max` along `dir` when the limb is folded short.
function joint(a: Pt, b: Pt, full: number, max: number, dir: Pt): Pt {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const bend = max * Math.sqrt(Math.max(0, 1 - (d / full) ** 2))
  return [(a[0] + b[0]) / 2 + dir[0] * bend, (a[1] + b[1]) / 2 + dir[1] * bend]
}

// A hand or foot through one climbing cycle (two holds). It grips the rope while the rope
// slides down with the scroll, then lets go and reaches up to the hold two above.
// Returns how far below its top position it is, in holds, and how far it is lifted off.
const HOLD = 0.68
function reach(phase: number) {
  const p = phase - Math.floor(phase)
  if (p < HOLD) return { down: 2 * p, lift: 0 }
  const t = (p - HOLD) / (1 - HOLD)
  const ease = t * t * (3 - 2 * t)
  return { down: 2 * HOLD * (1 - ease), lift: Math.sin(Math.PI * t) }
}

// The climber: a robot in armour (chest reactor, gauntlets with palm lights, boot jets),
// drawn in the site's plain greys. It hugs the rope (x = 0), which runs behind it. `u` is the gap between two hand
// holds in pixels; every length below is a multiple of it.
// The scroll drives the climb (limbs, weight shift, shoulder roll, head turn); the CSS
// adds the idle life (breathing, glowing visor and chest reactor) when the page is still.
// `holds` is how many hand holds it climbs per job, which keeps its hands locked to the
// rope at any size. `speed` (-1 .. 1) drives the effects that only show while moving.
function Climber({ pos, u, holds, speed }: { pos: number; u: number; holds: number; speed: number }) {
  const cycle = (pos * holds) / 2
  const v = Math.min(1, Math.abs(speed)) // 0 when still, 1 at a fast scroll
  const rising = speed >= 0
  const turn = Math.sin(cycle * 2 * Math.PI) // -1 while the left hand reaches, 1 for the right
  const bob = 0.07 * Math.sin(cycle * 4 * Math.PI)
  const sway = 0.07 * turn // the body leans toward the reaching hand
  const roll = 0.07 * turn // and that shoulder lifts

  const lh = reach(cycle) // left hand and right foot move together
  const rh = reach(cycle + 0.5) // right hand and left foot move together

  const shY = -0.78 + bob
  const hipY = 0.52 + bob
  const lSh: Pt = [-0.46 + sway, shY + roll]
  const rSh: Pt = [0.46 + sway, shY - roll]
  const lHip: Pt = [-0.25 + sway * 0.4, hipY]
  const rHip: Pt = [0.25 + sway * 0.4, hipY]
  // Hands and feet close on the rope, and swing a little wide while they reach.
  const lHand: Pt = [-0.05 - lh.lift * 0.22, -2.35 + lh.down]
  const rHand: Pt = [0.05 + rh.lift * 0.22, -2.35 + rh.down]
  const lFoot: Pt = [-0.13 - rh.lift * 0.2, 1.15 + rh.down * 0.8]
  const rFoot: Pt = [0.13 + lh.lift * 0.2, 1.15 + lh.down * 0.8]
  const lElbow = joint(lSh, lHand, 1.75, 0.42, [-1, 0.35])
  const rElbow = joint(rSh, rHand, 1.75, 0.42, [1, 0.35])
  const lKnee = joint(lHip, lFoot, 1.95, 0.5, [-1, -0.25])
  const rKnee = joint(rHip, rFoot, 1.95, 0.5, [1, -0.25])

  const px = (n: number) => +(n * u).toFixed(1)
  const P = (p: Pt) => `${px(p[0])} ${px(p[1])}`
  const seg = (a: Pt, b: Pt) => `M${P(a)} L${P(b)}`
  const line = 0.045 * u // outline weight

  // One limb segment: an outlined bar with a dark halo that lifts it off the rope.
  const limbPart = (a: Pt, b: Pt, w: number, key: string) => (
    <g key={key}>
      <path className="bot__halo" d={seg(a, b)} strokeWidth={px(w) + line * 5} />
      <path className="bot__edge" d={seg(a, b)} strokeWidth={px(w)} />
      <path className="bot__skin" d={seg(a, b)} strokeWidth={px(w) - line * 2} />
    </g>
  )
  const disc = (p: Pt, r: number, key: string) => (
    <g key={key}>
      <circle className="bot__plate" cx={px(p[0])} cy={px(p[1])} r={px(r)} strokeWidth={line} />
      <circle className="bot__solid" cx={px(p[0])} cy={px(p[1])} r={px(r * 0.38)} />
    </g>
  )
  // A gauntlet closed around the rope, with the palm light showing. It opens a little
  // while reaching.
  const hand = (p: Pt, lift: number, key: string) => (
    <g key={key}>
      <rect
        className="bot__solid"
        x={px(p[0] - 0.2)}
        y={px(p[1] - 0.11 - lift * 0.04)}
        width={px(0.4)}
        height={px(0.22 + lift * 0.08)}
        rx={px(0.08)}
      />
      <circle className="bot__glow bot__glow--palm" cx={px(p[0])} cy={px(p[1])} r={px(0.05)} />
    </g>
  )
  // A boot with its jet: a small pilot flame when still, a long one while climbing up.
  const thrust = 0.14 + (rising ? 1 : 0.3) * v
  const boot = (p: Pt, key: string) => (
    <g key={key}>
      <path className="bot__flame" d={`M${P([p[0] - 0.1, p[1] - 0.03])} L${P([p[0] + 0.1, p[1] - 0.03])} L${P([p[0], p[1] + thrust])} Z`} />
      <rect className="bot__solid" x={px(p[0] - 0.24)} y={px(p[1] - 0.22)} width={px(0.48)} height={px(0.22)} rx={px(0.06)} />
    </g>
  )

  // Sparks where a hand has just closed on the rope. They only show while climbing.
  const sparks = (p: Pt, phase: number, key: string) => {
    const f = phase - Math.floor(phase)
    const fresh = f < 0.16 ? 1 - f / 0.16 : 0
    const o = fresh * Math.min(1, v * 5)
    if (o < 0.03) return null
    const r0 = 0.24 + 0.2 * (1 - fresh)
    const r1 = r0 + 0.1 + 0.22 * fresh
    return (
      <g key={key} className="bot__spark" opacity={o.toFixed(2)} strokeWidth={line * 0.8}>
        {SPARK_ANGLES.map((a) => (
          <path key={a} d={seg([p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0], [p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1])} />
        ))}
      </g>
    )
  }

  // Torso: wide at the shoulders, narrow at the waist, then the hip block.
  const waistY = 0.12 + bob
  const waist = 0.25
  const torso = `M${P([lSh[0] + 0.04, lSh[1] - 0.16])} L${P([rSh[0] - 0.04, rSh[1] - 0.16])} L${P([rSh[0] + 0.06, rSh[1] + 0.12])} L${P([waist + sway * 0.7, waistY])} L${P([rHip[0] + 0.1, hipY - 0.12])} L${P([rHip[0] + 0.06, hipY + 0.1])} L${P([lHip[0] - 0.06, hipY + 0.1])} L${P([lHip[0] - 0.1, hipY - 0.12])} L${P([-waist + sway * 0.7, waistY])} L${P([lSh[0] - 0.06, lSh[1] + 0.12])} Z`
  const mid = (lSh[0] + rSh[0]) / 2
  // Chest armour: one plate from the collar down to the waist, with two plate lines below
  // the reactor.
  const plateTop = shY + 0.02
  const plateBottom = waistY - 0.1
  const plateAt = (t: number, inset = 0): [Pt, Pt] => {
    const y = plateTop + (plateBottom - plateTop) * t
    const cx = mid + (sway * 0.8 - mid) * t
    const half = 0.26 - 0.1 * t - inset
    return [[cx - half, y], [cx + half, y]]
  }
  const chestPlate = `M${P(plateAt(0)[0])} L${P(plateAt(0)[1])} L${P(plateAt(1)[1])} L${P(plateAt(1)[0])} Z`
  const reactor: Pt = [mid, shY + 0.32]

  // Head: turns and tips toward the hand that is reaching.
  const headC: Pt = [mid + sway * 0.5, shY - 0.6]
  const headW = 0.62
  const headH = 0.54
  const look = (turn * 7).toFixed(1)

  return (
    <svg className="climber" aria-hidden="true" width="1" height="1" overflow="visible">
      <defs>
        <radialGradient id="bot-aura">
          <stop className="bot__aura-in" offset="0" />
          <stop className="bot__aura-out" offset="1" />
        </radialGradient>
        <linearGradient id="bot-flame" x1="0" y1="0" x2="0" y2="1">
          <stop className="bot__flame-in" offset="0" />
          <stop className="bot__flame-out" offset="1" />
        </linearGradient>
      </defs>

      {/* a soft light behind the figure, stronger while it moves */}
      <g style={{ opacity: 0.5 + 0.5 * v }} className="bot__fade">
        <circle className="bot__aura" cx={px(sway)} cy={px(-0.25)} r={px(2.7)} />
      </g>
      {/* speed lines */}
      <g className={`bot__fade bot__streaks${rising ? '' : ' is-down'}`} style={{ opacity: v * 0.85 }} strokeWidth={line * 0.6}>
        {STREAKS.map(([x, top, bottom]) => (
          <path key={x} d={seg([x, top], [x, bottom])} />
        ))}
      </g>

      {/* arms reach up behind the helmet; the forearm gauntlets are thicker than the upper arms */}
      {limbPart(lSh, lElbow, 0.23, 'la1')}
      {limbPart(lElbow, lHand, 0.26, 'la2')}
      {limbPart(rSh, rElbow, 0.23, 'ra1')}
      {limbPart(rElbow, rHand, 0.26, 'ra2')}
      {disc(lElbow, 0.12, 'le')}
      {disc(rElbow, 0.12, 're')}
      {hand(lHand, lh.lift, 'lh')}
      {hand(rHand, rh.lift, 'rh')}
      {sparks(lHand, cycle, 'lsp')}
      {sparks(rHand, cycle + 0.5, 'rsp')}

      {/* legs sit behind the body, boots pinching the rope */}
      {limbPart(lHip, lKnee, 0.27, 'll1')}
      {limbPart(lKnee, lFoot, 0.3, 'll2')}
      {limbPart(rHip, rKnee, 0.27, 'rl1')}
      {limbPart(rKnee, rFoot, 0.3, 'rl2')}
      {disc(lKnee, 0.13, 'lk')}
      {disc(rKnee, 0.13, 'rk')}
      {boot(lFoot, 'lf')}
      {boot(rFoot, 'rf')}

      <g className="bot__core">
        <path className="bot__halo" d={torso} strokeWidth={line * 5} />
        <path className="bot__plate" d={torso} strokeWidth={line} />
        <path className="bot__detail" d={chestPlate} strokeWidth={line * 0.7} />
        <path className="bot__detail" d={seg(...plateAt(0.68, 0.03))} strokeWidth={line * 0.7} />
        <path className="bot__detail" d={seg(...plateAt(0.85, 0.03))} strokeWidth={line * 0.7} />
        <path className="bot__detail" d={seg([sway * 0.7, waistY], [(lHip[0] + rHip[0]) / 2, hipY + 0.08])} strokeWidth={line * 0.7} />
        {/* chest reactor, sending out slow rings of light */}
        <circle className="bot__ring" cx={px(reactor[0])} cy={px(reactor[1])} r={px(0.15)} strokeWidth={line * 0.6} />
        <circle className="bot__ring bot__ring--late" cx={px(reactor[0])} cy={px(reactor[1])} r={px(0.15)} strokeWidth={line * 0.6} />
        <circle className="bot__plate" cx={px(reactor[0])} cy={px(reactor[1])} r={px(0.15)} strokeWidth={line * 0.8} />
        <circle className="bot__glow bot__glow--core" cx={px(reactor[0])} cy={px(reactor[1])} r={px(0.095)} />

        {/* neck and head */}
        <path className="bot__edge" d={seg([mid, shY - 0.14], [headC[0], headC[1] + headH / 2])} strokeWidth={px(0.16)} />
        <g transform={`rotate(${look} ${px(headC[0])} ${px(headC[1])})`}>
          {/* antenna with a blinking tip */}
          <path
            className="bot__edge"
            d={seg([headC[0] + headW * 0.27, headC[1] - headH / 2], [headC[0] + headW * 0.27, headC[1] - headH / 2 - 0.26])}
            strokeWidth={line * 1.2}
          />
          <circle className="bot__glow bot__blink" cx={px(headC[0] + headW * 0.27)} cy={px(headC[1] - headH / 2 - 0.3)} r={px(0.055)} />
          <rect className="bot__solid" x={px(headC[0] - headW / 2 - 0.06)} y={px(headC[1] - 0.1)} width={px(headW + 0.12)} height={px(0.2)} rx={px(0.05)} />
          <rect
            className="bot__plate"
            x={px(headC[0] - headW / 2)}
            y={px(headC[1] - headH / 2)}
            width={px(headW)}
            height={px(headH)}
            rx={px(0.2)}
            strokeWidth={line}
          />
          <path
            className="bot__detail"
            d={seg([headC[0] - headW * 0.3, headC[1] + 0.14], [headC[0] + headW * 0.3, headC[1] + 0.14])}
            strokeWidth={line * 0.7}
          />
          <rect className="bot__glow" x={px(headC[0] - headW * 0.33)} y={px(headC[1] - 0.1)} width={px(headW * 0.66)} height={px(0.085)} rx={px(0.04)} />
          {/* a brighter spot that sweeps the visor from side to side */}
          <rect className="bot__scan" x={px(headC[0] - headW * 0.33)} y={px(headC[1] - 0.1)} width={px(headW * 0.11)} height={px(0.085)} rx={px(0.04)} />
        </g>
      </g>

      {/* shoulder caps sit over the top of the arms */}
      {disc(lSh, 0.19, 'lsd')}
      {disc(rSh, 0.19, 'rsd')}
    </svg>
  )
}

function SceneCard({ rung }: { rung: Rung }) {
  return (
    <>
      <p className="scene__meta">
        <span>{rung.period}</span>
        <span>{rung.location}</span>
      </p>
      <h3 className="scene__company">{rung.company}</h3>
      {rung.entity && <p className="scene__entity">{rung.entity}</p>}
      <p className="scene__role">{rung.role}</p>
      <p className="scene__logline">{rung.logline}</p>
      <ul className="scene__points">
        {rung.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      {rung.award && <p className="scene__award">{rung.award}</p>}
      <ul className="chips">
        {rung.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </>
  )
}

// Reduced-motion version: the same story as a plain list, newest at the top like the climb.
function StaticLadder() {
  const rungs = [...ladder].reverse()
  return (
    <section id="climb" className="climb-static" style={{ '--t': '100%' } as CSSProperties}>
      <header className="section-head">
        <p className="eyebrow">// the climb</p>
        <h2>{site.climb.title}</h2>
      </header>
      <ol>
        {rungs.map((r) => (
          <li key={r.level} className="scene scene--static">
            <p className="climb__count">
              level <b>{r.level}</b>
            </p>
            <SceneCard rung={r} />
          </li>
        ))}
      </ol>
    </section>
  )
}
