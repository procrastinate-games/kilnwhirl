import { TAU, radii, porcelain, shadow, reflection, brush, surface, ring, dot, paint } from './Porcelain.js'

const up = -Math.PI / 2
const milk = '#fff9df'
const paths = {
  crack: new Path2D('M-87 13L-27 -25L-12 -20L-2 -40L-4 -13L5 6L34 -19L47 -8L85 -14L45 16L35 11L42 34L26 16L-12 33L-27 -1L-42 4L-51 28L-56 10Z'),
  split: new Path2D('M-73 7L-24 -16L-13 -13L1 18L35 -11L46 0L72 -10L46 9L35 1L-9 24L-23 -9Z'),
  diamond: new Path2D('M0 -23L21 0L0 23L-21 0Z'),
  check: new Path2D('M-16 -2L-5 10L17 -12'),
  star: new Path2D('M0 -1Q.1 -.13 .75 0Q.1 .13 0 1Q-.1 .13 -.75 0Q-.1 -.13 0 -1')
}

function hazard(g, r) {
  g.save()
  g.translate(0,-r)
  g.fillStyle = '#ff684d'
  g.strokeStyle = '#b13925'
  g.lineWidth = 4
  g.stroke(paths.crack)
  g.fill(paths.crack)
  g.fillStyle = '#791d19'
  g.fill(paths.split)
  g.restore()
}

function glaze(g, r, result) {
  const hit = result === 'hit'
  const dark = hit ? '#b65b0c' : '#005648'
  const mid = hit ? '#ffb124' : '#00a789'
  const light = hit ? '#ffe678' : '#34d7af'
  const start = up - .218, end = up + .218
  ring(g, r - 4, 66, '#8a4c2145', start, end)
  ring(g, r, 64, dark, start, end)
  ring(g, r + 2, 55, mid, start, end)
  ring(g, r + 11, 33, light, start, end)
  ring(g, r + 19, 6, '#ffffdbb5', start, up - .105)
  ring(g, r + 19, 6, '#ffffdbb5', up + .123, end - .02)
  g.save()
  g.translate(0, -r)
  if (hit) {
    g.strokeStyle = '#a6540b'
    g.lineWidth = 15
    g.stroke(paths.check)
    g.lineWidth = 9
    g.strokeStyle = milk
    g.stroke(paths.check)
  } else {
    g.fillStyle = milk
    g.strokeStyle = '#006650'
    g.lineWidth = 8
    g.stroke(paths.diamond)
    g.fill(paths.diamond)
  }
  g.restore()
}

function pattern(g, marks) {
  for (const mark of marks) {
    g.save()
    g.rotate(-TAU * mark.at)
    if (mark.result) g.globalAlpha = .26
    hazard(g, radii[1-mark.lane])
    if (mark.result === 'miss') g.globalAlpha = .25
    else g.globalAlpha = 1
    glaze(g, radii[mark.lane], mark.result)
    g.restore()
  }
}

function star(g, x, y, size, color) {
  g.save()
  g.translate(x, y)
  g.scale(size, size)
  g.fillStyle = color
  g.fill(paths.star)
  g.restore()
}

function shine(g, time) {
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4 - 2
    const radius = [469, 235, 308, 407, 195][i]
    const size = Math.max(0, Math.sin(time * .0035 + i * 1.28) - .73) * 114
    if (size > 1) star(g, radius * Math.cos(a), radius * Math.sin(a), size, '#fffefa')
  }
}

function firing(g, time) {
  const t = time / 810
  const spread = 1 - (1-t)**3
  g.globalAlpha = Math.sin(Math.PI * t)
  ring(g, 231 + spread * 263, 29 * (1-t), '#ffce32')
  ring(g, 235 + spread * 263, 9 * (1-t), '#fff3ba')
  ring(g, 218, 16, '#ffb625')
  for (let i = 0; i < 23; i++) {
    const a = i * TAU / 23
    const radius = 206 + (i % 3 * 98 + 94) * spread
    star(g, radius * Math.cos(a), radius * Math.sin(a), i % 2 ? 28 : 18, i%3 ? '#ffac22' : milk)
  }
  g.globalAlpha = 1
}

function splash(g, event) {
  const t = event.age / 450
  const hit = event.result === 'hit'
  g.save()
  g.translate(0,-event.r)
  g.globalAlpha = 1-t
  ring(g, 24 + 60*t, 9*(1-t), hit ? '#fffbc0' : '#ff4a26')
  for (let i = 0; i < 14; i++) {
    const distance = 21 + (i%4 * 19 + 40) * Math.sqrt(t)
    const a = i * 2.4
    const x = Math.cos(a)*distance
    const y = Math.sin(a)*distance + t*t*55
    if (i%3 && hit) star(g, x,y, 19 - t*6, i % 2 ? milk : '#ffb208')
    else dot(g,x,y, (1-t)*9+2, hit ? '#00c09a' : '#ee4928')
  }
  g.restore()
}

function cursor(g, pen, r, pulse, miss) {
  g.save()
  g.translate(0, -r)
  // Bright ring marks the judging point even while the brush is in motion.
  ring(g, 29+pulse, 14, miss ? '#a82e14' : '#122847')
  ring(g, 29+pulse, 7, miss ? '#ff8b57' : '#fff5b4')
  dot(g,0,0,17,miss ? '#ff5a3b' : '#00b497')
  dot(g,-5,-5,6,milk)
  g.translate(6,-6)
  g.rotate(-.366 - (380-r) * .0028)
  g.scale(.89, 1)
  g.drawImage(pen,-20,-52)
  g.restore()
}

export function createArt(ctx, size) {
  const cached = painter => surface(1080,1080,540,540,painter)
  const base = cached(shadow)
  const plate = cached(porcelain)
  const gloss = cached(reflection)
  const pen = surface(464,134,20,52,g => {
    g.shadowColor = '#2c18098a'
    g.shadowOffsetY = 13
    g.shadowBlur = 12
    brush(g)
  })
  let time = 0, glow = 1000, lastFired = 0, lastJudged = 0
  let effect = null, radius = radii[1]
  return (state, deltaMs) => {
    const dt = state.mode === 'paused' ? 0 : deltaMs
    time += dt
    glow += dt
    if (effect && (effect.age += dt) > 450) effect = null
    if (state.fired > lastFired) glow = 0
    lastFired = state.fired
    const judged = state.marks.reduce((n,m) => n + (m.result ? 1 : 0), 0)
    if (judged > lastJudged) {
      const m = state.marks[judged-1]
      effect = { age: 0, r: radii[m.result === 'hit' ? m.lane : 1-m.lane], result: m.result }
    }
    lastJudged = judged
    if (state.mode === 'title' || state.remaining === 90000) {
      glow = 1000
      effect = null
      radius = radii[state.lane]
    }
    radius += (radii[state.lane]-radius) * (1-Math.exp(-dt/31))
    const miss = effect?.result === 'miss' && effect.age < 260
    ctx.clearRect(0,0,size,size)
    ctx.save()
    ctx.scale(size / 1080,size / 1080)
    ctx.translate(540,540)
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.drawImage(base,-540,-540)
    ctx.save()
    ctx.rotate(state.progress * TAU)
    ctx.drawImage(plate,-540,-540)
    pattern(ctx,state.marks)
    ctx.restore()
    ctx.drawImage(gloss,-540,-540)
    if (state.mode === 'title') shine(ctx,time)
    if (glow < 810) firing(ctx, glow)
    cursor(ctx,pen,radius,2 + 2*Math.sin(time * .006),miss)
    if (effect) splash(ctx,effect)
    ctx.restore()
  }
}
