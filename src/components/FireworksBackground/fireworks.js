/**
 * Ambient canvas fireworks for the site background. Rockets rise, burst into
 * gravity-pulled sparks that fade. Tuned calm (few concurrent rockets, gentle
 * cadence) so it reads as atmosphere, never distraction. The canvas is screen-
 * blended over the page, so dark trails stay invisible and only light adds glow.
 *
 * Pauses while the tab is hidden. Returns a cleanup that stops everything.
 */
const COLORS = ['#e0701f', '#f59a45', '#f3ebdd', '#ffd8a1', '#fff6e8']
const GRAVITY = 0.035
const AIR = 0.987
const MAX_ROCKETS = 6

const rand = (min, max) => min + Math.random() * (max - min)
const pick = (arr) => arr[(Math.random() * arr.length) | 0]

export function runFireworks(canvas) {
  const ctx = canvas.getContext('2d')
  let w = 0
  let h = 0
  let dpr = 1
  let raf = 0
  let running = true
  let last = performance.now()
  let launchAt = 0
  const rockets = []
  const sparks = []

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()
  window.addEventListener('resize', resize)

  const launch = () => {
    rockets.push({
      x: rand(w * 0.15, w * 0.85),
      y: h,
      vx: rand(-0.5, 0.5),
      vy: rand(-12, -10),
      target: rand(h * 0.05, h * 0.4),
      color: pick(COLORS),
    })
  }

  const burst = (x, y, color) => {
    const scale = Math.min(w, h) / 900 // bursts grow with the viewport
    const count = (rand(70, 120)) | 0
    const power = rand(6, 11) * (0.7 + scale)
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + rand(-0.1, 0.1)
      const speed = power * rand(0.45, 1)
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life: 1,
        decay: rand(0.006, 0.015),
        color: Math.random() < 0.7 ? color : pick(COLORS),
        size: rand(1.8, 3.8),
      })
    }
  }

  const frame = (now) => {
    const dt = Math.min((now - last) / 16.67, 2.4)
    last = now

    // trailing fade (invisible under screen blend, but thins older sparks)
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = 'rgba(5, 14, 11, 0.3)'
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'

    if (now > launchAt && rockets.length < MAX_ROCKETS) {
      launch()
      launchAt = now + rand(300, 750)
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]
      r.x += r.vx * dt
      r.y += r.vy * dt
      r.vy += GRAVITY * 6 * dt
      ctx.beginPath()
      ctx.fillStyle = r.color
      ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2)
      ctx.fill()
      if (r.vy >= -1 || r.y <= r.target) {
        burst(r.x, r.y, r.color)
        rockets.splice(i, 1)
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]
      s.vx *= AIR
      s.vy = s.vy * AIR + GRAVITY * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.life -= s.decay * dt
      if (s.life <= 0) {
        sparks.splice(i, 1)
        continue
      }
      ctx.globalAlpha = Math.max(s.life, 0)
      ctx.beginPath()
      ctx.fillStyle = s.color
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    if (running) raf = requestAnimationFrame(frame)
  }

  const onVisibility = () => {
    if (document.hidden) {
      running = false
      cancelAnimationFrame(raf)
    } else if (!running) {
      running = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  launch()
  raf = requestAnimationFrame(frame)

  return () => {
    running = false
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}
