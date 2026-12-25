// The plate and brush are drawn once at load time. All coordinates in wheel units.
export const TAU = 2 * Math.PI
const blue = '#164685', ink = '#112e60', cornflower = '#2c70ae'
const honey = '#f6ad37', milk = '#fff6db', ember = '#e65f35', jade = '#137b79'

export function surface(w, h, x, y, paint) {
  const tile = document.createElement('canvas')
  tile.width = w
  tile.height = h
  const g = tile.getContext('2d')
  g.translate(x, y)
  g.lineJoin = g.lineCap = 'round'
  paint(g)
  return tile
}

export function paint(g, data, fill, line, width = 1) {
  const path = new Path2D(data)
  if (fill) {
    g.fillStyle = fill
    g.fill(path)
  }
  if (line) {
    g.strokeStyle = line
    g.lineWidth = width
    g.stroke(path)
  }
}

export function dot(g, x, y, r, color) {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, TAU)
  g.fill()
}

export function ring(g, r, width, color, start = 0, end = TAU) {
  g.beginPath()
  g.arc(0, 0, r, start, end)
  g.lineWidth = width
  g.strokeStyle = color
  g.stroke()
}

function ramp(gradient, colors) {
  colors.forEach((value,i) => gradient.addColorStop(i / (colors.length - 1), value))
  return gradient
}

function sprig(g, x, y, angle, scale, color) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  g.scale(scale, scale)
  paint(g, 'M0 0Q-1 -33 15 -75', null, color, 5)
  paint(g, 'M6 -44Q-27 -44 -19 -72Q8 -62 6 -44M1 -20Q-31 -26 -27 -50Q-3 -44 1 -20M2 -26Q9 -56 38 -51Q32 -27 2 -26M8 -52Q39 -51 40 -82Q12 -75 8 -52', color)
  dot(g, 14, -84, 8, ember)
  g.restore()
}

function blossom(g, x, y, r, color) {
  g.save()
  g.translate(x, y)
  g.scale(r / 30, r / 30)
  for (let i = 0; i < 6; i++) {
    paint(g, 'M0 0C-2 -3 -20 -27 -1 -30C17 -32 10 -11 0 0', color)
    g.rotate(TAU / 6)
  }
  dot(g, 0, 0, 12, milk)
  dot(g, 0, 0, 8, honey)
  g.restore()
}

// An illustrated songbird with a curling tail, leaf-shaped feathers and a crown.
function bird(g) {
  sprig(g, -10, -85, -.61, 1.03, jade)
  sprig(g, 85, 109, 1.1, 1.08, blue)
  sprig(g, -77, 89, -1.26, 1.05, blue)
  blossom(g, -106, -113, 35, ember)
  blossom(g, -52, 147, 32, blue)
  blossom(g, 152, -31, 25, ember)
  dot(g, -58, -75, 8, honey)
  dot(g, 14, 152, 8, honey)
  dot(g, -108, 121, 8, honey)
  dot(g, 70, 145, 7, ember)
  dot(g, 174, 4, 7, honey)
  dot(g, 0, -176, 6, ember)
  paint(g, 'M-82 75 Q-42 133 94 118 M16 79L6 115L-8 119 M58 77L48 119L34 124', null, ink, 7)
  // Tail
  paint(g, 'M-36 33C-127 69 -195 18 -166 -81Q-144 -7 -76 -25Q-25 -36 -6 15', blue)
  paint(g, 'M-82 26Q-159 65 -180 -17Q-145 34 -83 15', cornflower)
  paint(g, 'M-150 -30Q-116 8 -67 -19M-142 1Q-122 17 -98 8', null, milk, 6)
  paint(g, 'M-124 -53Q-91 -84 -54 -40Q-109 -29 -124 -53', honey)
  // Plume and beak
  paint(g, 'M57 -108Q18 -129 20 -165Q52 -163 57 -108M65 -120Q42 -149 65 -168Q90 -150 65 -120M74 -113Q74 -148 104 -140Q105 -115 74 -113', ember)
  paint(g, 'M101 -102L154 -85L105 -66Z', honey, '#b45227', 4)
  paint(g, 'M109 -84L149 -85', null, '#b45227', 4)
  // Breast
  const cobalt = ramp(g.createLinearGradient(-7, -130, 46, 105), [cornflower, blue, '#102f69'])
  paint(g, 'M-108 -1C-54 -18 -19 -4 -6 -63C3 -110 34 -136 75 -126C114 -117 126 -89 121 -42C135 32 102 101 20 100Q-65 99 -108 -1', cobalt)
  paint(g, 'M34 93C103 63 58 6 95 -35Q107 -48 121 -54Q150 68 34 93', honey)
  paint(g, 'M103 -28Q92 -24 91 -14M108 -5Q100 0 99 10M107 20Q104 28 99 33', null, ember, 5)
  // Eye, cheek and collar
  dot(g, 78, -87, 21, milk)
  dot(g, 81, -88, 13, ink)
  dot(g, 85, -92, 4, 'white')
  dot(g, 52, -56, 14, ember)
  paint(g, 'M19 -77Q18 -66 24 -61M30 -94L26 -88M28 -33Q58 -13 86 -36', null, milk, 5)
  // Wing
  paint(g, 'M-95 7C-72 0 46 -57 56 13C65 71 -28 101 -95 7Z', jade, milk, 6)
  paint(g, 'M-78 13Q-35 47 -8 18M-40 44Q-7 54 11 33', null, '#71c9b0', 6)
  paint(g, 'M-31 6Q-18 -9 11 -9Q1 14 -31 6', honey)
  paint(g, 'M18 45Q51 2 17 -12', null, milk, 6)
  dot(g, 15, 11, 6, milk)
}

// Join a garland around the raised rim. Each flower grows in the tangential direction.
function border(g) {
  for (let i = 0; i < 18; i++) {
    g.save()
    g.translate(0,-460)
    blossom(g, 0, 0, 24, blue)
    for (const sign of [-1, 1]) {
      g.save()
      g.scale(sign, 1)
      paint(g, 'M25 0Q47 15 79 5', null, blue, 3.6)
      paint(g, 'M26 2Q47 0 50 23Q31 22 26 2M42 6Q40 -16 69 -15Q66 3 42 6', blue)
      dot(g, 31, -10, 4, cornflower)
      g.restore()
    }
    dot(g, 80, 7, 7, '#db8624')
    g.restore()
    g.rotate(TAU / 18)
  }
}

export const radii = [286, 380]

export function porcelain(g) {
  const bisque = ramp(g.createRadialGradient(0,0,175,0,0,500),
    ['#fff8df','#f7e9c9','#f8eaca','#fbf2da','#eed5ab','#f5e1b5','#ffeec9'])
  dot(g, 0, 0, 500, bisque)
  ring(g, 494, 10, blue)
  ring(g, 485, 3, '#ce7b21')
  ring(g, 434, 7, blue)
  ring(g, 425, 3, '#cc862d')
  border(g)
  for (const r of radii) {
    ring(g, r + 1, 79, '#ffffec')
    ring(g, r - 1, 77, '#bc875799')
    ring(g, r, 71, '#e7cc9d')
    ring(g, r, 64, '#efd9b1')
    ring(g, r, 3, '#b68954a1')
  }
  ring(g, 231, 6, blue)
  ring(g, 222, 3, '#d99536')
  for (let i = 0; i < 48; i++) {
    dot(g, 0, -207, i % 2 ? 3 : 5, i % 2 ? honey : blue)
    g.rotate(TAU / 48)
  }
  bird(g)
  // Small scattered inclusions under the glaze and subtle throwing rings.
  let seed = 1932
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (let i = 0; i < 340; i++) {
    const start = random() * TAU
    ring(g, 28 + random() * 469, 1 + random() * 3, i%2 ? '#91501c09' : '#fff9e910', start, start + random() * 2)
  }
  for (let i = 0; i < 26000; i++) {
    const x = random() * 1000 - 500, y = random() * 1000 - 500
    if (x*x + y*y > 497 * 497) continue
    const size = .4 + random() ** 3 * 1.8
    dot(g, x, y, size, i%18 === 0 ? '#794a2c46' : i%2 ? '#fffddd24' : '#83451711')
  }
}

export function shadow(g) {
  g.shadowColor = '#001523b3'
  g.shadowOffsetY = 10
  g.shadowBlur = 22
  dot(g, 0, 10, 501, ink)
  g.shadowBlur = g.shadowOffsetY = 0
  dot(g, 0, 10, 501, ramp(g.createLinearGradient(-500,0,500,0),
    ['#eac492','#c08750','#854826','#5f391e','#a67137']))
  dot(g, 0, 4, 501, '#fbd592')
  dot(g, 0, 0, 501, '#fffce9')
}

export function reflection(g) {
  const rim = g.createRadialGradient(0,0,382,0,0,500)
  for (const [offset,color] of [[0,'#80512300'],[.3,'#80512316'],[.4,'#60270831'],[.54,'#fff6ca02'],[.83,'#fff6ca11'],[1,'#48150726']]) {
    rim.addColorStop(offset, color)
  }
  dot(g,0,0,500,rim)
  const shine = ramp(g.createLinearGradient(-310,-330,240,470),
    ['#fffef457','#fffdde09','#ffebbb00','#ffa2320c','#84330219'])
  dot(g,0,0,500,shine)
  ring(g,493,5,'#fffefa99',3.31,4.27)
  ring(g,493,5,'#fffefa99',4.31,4.42)
  ring(g,422,5,'#fffefa99',.67,1.63)
  ring(g,422,5,'#fffefa99',1.68,1.93)
}

export function brush(g) {
  const bands = (...colors) => ramp(g.createLinearGradient(0,-29,0,29), colors)
  const brass = bands('#7d3b20','#ffcb59','#fff0ad','#eda534','#b46720','#783824','#e69731')
  const wood = bands('#5a2115','#cc622d','#fda851','#d77029','#84361a','#552319')
  const hair = bands('#4c1c19','#913a1a','#f99f45','#c76c2c','#6a2d18','#46201a')
  // Varnished wood
  paint(g,'M116 -23Q177 -37 254 -25L393 -14Q416 -12 416 0T394 16L249 26Q173 35 116 25Z',wood,'#431f1a',5)
  paint(g,'M170 -17Q246 -26 355 -10M186 -13L215 -13',null,'#ffe9a3a6',4)
  paint(g,'M185 16Q218 9 250 14T362 8 M280 2L379 -1 M180 0Q216 -5 237 0T303 4',null,'#7434188a',3)
  paint(g,'M346 -18L394 -15Q418 -13 418 0Q418 16 394 16L346 19Z', bands(blue,cornflower,ink,blue),'#3e211a',3)
  g.fillStyle = brass
  g.fillRect(344,-19,8,39)
  g.fillRect(363,-18,4,36)
  dot(g,392,0,7,'#ffc251')
  // A tuft of bristles carrying a bead of glaze.
  paint(g,'M0 0C31 -3 32 -40 101 -26L101 26Q70 37 0 0Z',hair,'#3e211a',4)
  for (let i = -3; i <= 3; i++) {
    paint(g, `M19 0 Q54 ${8*i} 91 ${i*7}`,null,i%2 ? '#fdda8982' : '#57281493',2)
  }
  paint(g,'M0 0C25 -2 39 -33 65 -29Q57 -14 46 -11L57 -10Q43 1 36 2L46 4Q38 13 27 13Z',bands('#054343','#18ceae','#027f76','#044f52'),'#0d4a47',3)
  paint(g,'M16 -3Q32 -8 48 -22',null,'#a8ffe7',4)
  // Brass ferrule and its blue enamel band.
  paint(g,'M89 -29L166 -28Q172 0 166 28L89 29Q81 0 89 -29Z',brass,'#69351f',4)
  paint(g,'M108 -29L138 -29Q142 0 138 29L108 29Q104 0 108 -29',bands(blue,cornflower,ink,blue))
  paint(g,'M98 -28Q92 0 98 28M150 -28Q154 0 150 28M158 -28Q162 0 158 28',null,'#7f421d',3)
  paint(g,'M112 0L122 -14L134 0L122 14Z',honey)
}
