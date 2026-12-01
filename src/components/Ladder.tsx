import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ladder, type Rung } from '../data'

const N = ladder.length
const STEPS = 4 // ladder rungs between one job and the next
const clamp = (min: number, v: number, max: number) => Math.min(max, Math.max(min, v))

// The climb: a pinned stage while the section scrolls past. Scroll progress moves the
// rungs down past still rails while a robot climbs in place, so the view "climbs" from
// the first job (bottom) to the current one (top).
export function Ladder({ reduced }: { reduced: boolean }) {
  if (reduced) return <StaticLadder />
  return <ScrollLadder />
}

function ScrollLadder() {
  const sectionRef = useRef<HTMLElement>(null)
  const ladderRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(0) // continuous job position, 0 .. N-1
  // gap: pixels between two jobs. half: half the ladder's width. Both follow the screen size.
  const [size, setSize] = useState({ gap: 160, half: 60 })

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
      const gap = window.innerWidth <= 600 ? clamp(104, h * 0.17, 150) : clamp(120, h * 0.21, 200)
      const half = (ladderRef.current?.clientWidth ?? 120) / 2
      setSize((s) => (s.gap === gap && s.half === half ? s : { gap, half }))
    }
    const tick = () => {
      const d = target - shown
      if (Math.abs(d) < 0.0008) {
        shown = target
        frame = 0
      } else {
        shown += d * 0.16
        frame = requestAnimationFrame(tick)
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
    '--R': `${size.gap}px`,
    '--t': `${((pos / (N - 1)) * 100).toFixed(1)}%`,
  } as CSSProperties

  // Plain rungs between the jobs, plus a few past each end so the ladder never looks cut off.
  const steps: number[] = []
  for (let k = -3 * STEPS; k <= (N - 1) * STEPS + 3 * STEPS; k++) if (k % STEPS !== 0 || k < 0 || k > (N - 1) * STEPS) steps.push(k)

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

        <div className="ladder" ref={ladderRef}>
          <div className="ladder__lit" aria-hidden="true" />
          <ol className="ladder__track">
            {steps.map((k) => (
              <li key={`s${k}`} className="ladder__step" aria-hidden="true" style={{ '--i': k / STEPS } as CSSProperties} />
            ))}
            {ladder.map((r, i) => (
              <li
                key={r.level}
                className={`ladder__rung${i === active ? ' is-active' : ''}${i < active ? ' is-done' : ''}`}
                style={{ '--i': i } as CSSProperties}
              >
                <button onClick={() => jumpTo(i)} aria-label={`Level ${r.level}: ${r.company}`}>
                  <span className="ladder__bar" />
                  <span className="ladder__label">{r.short}</span>
                </button>
              </li>
            ))}
          </ol>
          <Climber pos={pos} u={size.gap / STEPS} half={size.half} />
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

// Where the elbow or knee sits for a limb running from `a` to `b`. Seen from behind, a
// bent limb mostly folds toward the ladder, so the joint only shifts a little sideways:
// none when the limb is at full stretch (`full`), up to `max` when it is folded short.
// `out` picks the side it bends to: -1 left, 1 right.
function joint(a: Pt, b: Pt, full: number, max: number, out: number): Pt {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const d = Math.max(0.001, Math.hypot(dx, dy))
  const bend = max * Math.sqrt(Math.max(0, 1 - (d / full) ** 2))
  let px = (-dy / d) * bend
  let py = (dx / d) * bend
  if (Math.sign(px || out) !== out) {
    px = -px
    py = -py
  }
  return [a[0] + dx / 2 + px, a[1] + dy / 2 + py]
}

// A hand or foot through one climbing cycle (two rungs). It holds its rung while the rung
// slides down with the scroll, then lets go and reaches up to the rung two above.
// Returns how far below its top position it is, in rungs, and how far it is lifted off.
const HOLD = 0.68
function reach(phase: number) {
  const p = phase - Math.floor(phase)
  if (p < HOLD) return { down: 2 * p, lift: 0 }
  const t = (p - HOLD) / (1 - HOLD)
  const ease = t * t * (3 - 2 * t)
  return { down: 2 * HOLD * (1 - ease), lift: Math.sin(Math.PI * t) }
}

// The climber: a humanoid robot seen from behind, drawn around the middle of the ladder.
// `u` is the gap between two rungs in pixels; every length below is a multiple of it.
// The scroll drives the climb (limbs, weight shift, shoulder roll, head turn); the CSS
// adds the idle life (breathing, glowing visor and core) when the page is still.
function Climber({ pos, u, half }: { pos: number; u: number; half: number }) {
  const cycle = (pos * STEPS) / 2
  const grip = Math.min(half / u, 1.05) // hands and feet stay inside the rails
  const s = Math.min(1, grip / 0.9) // a narrow ladder (phones) gets a narrower robot
  const turn = Math.sin(cycle * 2 * Math.PI) // -1 while the left hand reaches, 1 for the right
  const bob = 0.07 * Math.sin(cycle * 4 * Math.PI)
  const sway = 0.1 * turn // the body leans toward the reaching hand
  const roll = 0.07 * turn // and that shoulder lifts

  const lh = reach(cycle) // left hand and right foot move together
  const rh = reach(cycle + 0.5) // right hand and left foot move together

  const shY = -0.78 + bob
  const hipY = 0.52 + bob
  const lSh: Pt = [-0.5 * s + sway, shY + roll]
  const rSh: Pt = [0.5 * s + sway, shY - roll]
  const lHip: Pt = [-0.27 * s + sway * 0.4, hipY]
  const rHip: Pt = [0.27 * s + sway * 0.4, hipY]
  const lHand: Pt = [-grip * 0.9 + lh.lift * 0.14, -2 + lh.down - lh.lift * 0.12]
  const rHand: Pt = [grip * 0.9 - rh.lift * 0.14, -2 + rh.down - rh.lift * 0.12]
  const lFoot: Pt = [-grip * 0.5 + rh.lift * 0.12, 1 + rh.down - rh.lift * 0.12]
  const rFoot: Pt = [grip * 0.5 - lh.lift * 0.12, 1 + lh.down - lh.lift * 0.12]
  const lElbow = joint(lSh, lHand, 1.5, 0.36, -1)
  const rElbow = joint(rSh, rHand, 1.5, 0.36, 1)
  const lKnee = joint(lHip, lFoot, 2.0, 0.34, -1)
  const rKnee = joint(rHip, rFoot, 2.0, 0.34, 1)

  const px = (n: number) => +(n * u).toFixed(1)
  const P = (p: Pt) => `${px(p[0])} ${px(p[1])}`
  const seg = (a: Pt, b: Pt) => `M${P(a)} L${P(b)}`
  const line = 0.045 * u // outline weight

  // One limb: two outlined segments (thicker near the body), a joint disc, and an end piece.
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
  // A hand: a gripper closed around the rung. It opens a little while reaching.
  const hand = (p: Pt, lift: number, key: string) => (
    <rect
      key={key}
      className="bot__solid"
      x={px(p[0] - 0.19)}
      y={px(p[1] - 0.1 - lift * 0.04)}
      width={px(0.38)}
      height={px(0.2 + lift * 0.08)}
      rx={px(0.08)}
    />
  )
  const foot = (p: Pt, key: string) => (
    <rect key={key} className="bot__solid" x={px(p[0] - 0.22)} y={px(p[1] - 0.2)} width={px(0.44)} height={px(0.2)} rx={px(0.06)} />
  )

  // Torso: wide at the shoulders, narrow at the waist, then the hip block.
  const waistY = 0.12 + bob
  const waist = 0.25 * s
  const torso = `M${P([lSh[0] + 0.04, lSh[1] - 0.16])} L${P([rSh[0] - 0.04, rSh[1] - 0.16])} L${P([rSh[0] + 0.06, rSh[1] + 0.12])} L${P([waist + sway * 0.7, waistY])} L${P([rHip[0] + 0.1, hipY - 0.12])} L${P([rHip[0] + 0.06, hipY + 0.1])} L${P([lHip[0] - 0.06, hipY + 0.1])} L${P([lHip[0] - 0.1, hipY - 0.12])} L${P([-waist + sway * 0.7, waistY])} L${P([lSh[0] - 0.06, lSh[1] + 0.12])} Z`
  const mid = (lSh[0] + rSh[0]) / 2
  const backPlate = `M${P([mid - 0.26 * s, shY + 0.02])} L${P([mid + 0.26 * s, shY + 0.02])} L${P([sway * 0.8 + 0.16 * s, waistY - 0.1])} L${P([sway * 0.8 - 0.16 * s, waistY - 0.1])} Z`

  // Head: turns and tips toward the hand that is reaching.
  const headC: Pt = [mid + sway * 0.5, shY - 0.6]
  const headW = 0.62 * s
  const headH = 0.54
  const look = (turn * 7).toFixed(1)

  return (
    <svg className="climber" aria-hidden="true" width="1" height="1" overflow="visible">
      {/* legs sit behind the body */}
      {limbPart(lHip, lKnee, 0.27, 'll1')}
      {limbPart(lKnee, lFoot, 0.21, 'll2')}
      {limbPart(rHip, rKnee, 0.27, 'rl1')}
      {limbPart(rKnee, rFoot, 0.21, 'rl2')}
      {disc(lKnee, 0.13, 'lk')}
      {disc(rKnee, 0.13, 'rk')}
      {foot(lFoot, 'lf')}
      {foot(rFoot, 'rf')}

      <g className="bot__core">
        <path className="bot__halo" d={torso} strokeWidth={line * 5} />
        <path className="bot__plate" d={torso} strokeWidth={line} />
        <path className="bot__detail" d={backPlate} strokeWidth={line * 0.7} />
        <path className="bot__detail" d={seg([sway * 0.7, waistY], [(lHip[0] + rHip[0]) / 2, hipY + 0.08])} strokeWidth={line * 0.7} />
        {/* power core, between the shoulder blades */}
        <circle className="bot__detail" cx={px(mid)} cy={px(shY + 0.36)} r={px(0.15)} strokeWidth={line * 0.7} />
        <circle className="bot__glow bot__glow--core" cx={px(mid)} cy={px(shY + 0.36)} r={px(0.085)} />

        {/* neck and head */}
        <path className="bot__edge" d={seg([mid, shY - 0.14], [headC[0], headC[1] + headH / 2])} strokeWidth={px(0.16)} />
        <g transform={`rotate(${look} ${px(headC[0])} ${px(headC[1])})`}>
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
        </g>
      </g>

      {/* arms in front, reaching up the ladder */}
      {limbPart(lSh, lElbow, 0.25, 'la1')}
      {limbPart(lElbow, lHand, 0.19, 'la2')}
      {limbPart(rSh, rElbow, 0.25, 'ra1')}
      {limbPart(rElbow, rHand, 0.19, 'ra2')}
      {disc(lSh, 0.16, 'ls')}
      {disc(rSh, 0.16, 'rs')}
      {disc(lElbow, 0.12, 'le')}
      {disc(rElbow, 0.12, 're')}
      {hand(lHand, lh.lift, 'lh')}
      {hand(rHand, rh.lift, 'rh')}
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

// Reduced-motion version: the same story as a plain list, newest at the top like a ladder.
function StaticLadder() {
  const rungs = [...ladder].reverse()
  return (
    <section id="climb" className="climb-static" style={{ '--t': '100%' } as CSSProperties}>
      <header className="section-head">
        <p className="eyebrow">// the climb</p>
        <h2>From first rung to now</h2>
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
