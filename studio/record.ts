import { createRobot } from './robot'

// Draws every frame of the walking loop and sends it to a small local receiver (see record.sh).
const WIDTH = 1440
const HEIGHT = 1200
const RATE = 60
// One pair of steps takes 54 frames, so the walk repeats exactly after 17 pairs
const FRAMES = 54 * 17
const WARM_UP = FRAMES * 2

const status = document.getElementById('status')!
const picture = document.createElement('canvas')
picture.width = WIDTH
picture.height = HEIGHT
picture.style.width = '900px'
document.body.append(picture)
const c = picture.getContext('2d')!

// Purple light behind the robot that ends in pure black before the edges
const ellipse = (x: number, y: number, rx: number, ry: number, stops: [number, string][]) => {
  c.save()
  c.translate(x, y)
  c.scale(rx, ry)
  const light = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  for (const [at, colour] of stops) light.addColorStop(at, colour)
  c.fillStyle = light
  c.fillRect(-4, -4, 8, 8)
  c.restore()
}

// Fine noise keeps the dark gradient smooth after the video is compressed
const grain = document.createElement('canvas')
grain.width = WIDTH
grain.height = HEIGHT
const g = grain.getContext('2d')!
const dots = g.createImageData(WIDTH, HEIGHT)
for (let i = 0; i < dots.data.length; i += 4) {
  dots.data.fill(Math.random() * 255, i, i + 3)
  dots.data[i + 3] = 5
}
g.putImageData(dots, 0, 0)

// Everything fades to pure black well before the border, along a rounded shape, so the page shows no frame
const mask = document.createElement('canvas')
mask.width = WIDTH
mask.height = HEIGHT
const m = mask.getContext('2d')!
const shade = m.createImageData(WIDTH, HEIGHT)
for (let y = 0; y < HEIGHT; y++) {
  for (let x = 0; x < WIDTH; x++) {
    const far = Math.hypot(Math.abs((x / WIDTH) * 2 - 1) ** 1.25, Math.abs((y / HEIGHT) * 2 - 1) ** 1.25)
    const t = Math.min(1, Math.max(0, (far - 0.5) / 0.48))
    shade.data[(y * WIDTH + x) * 4 + 3] = 255 * t * t * (3 - 2 * t)
  }
}
m.putImageData(shade, 0, 0)

const robot = await createRobot(WIDTH, HEIGHT, FRAMES / RATE)
for (let i = 0; i < WARM_UP; i++) robot.step(1 / RATE)
for (let i = 0; i < FRAMES; i++) {
  robot.step(1 / RATE)
  c.fillStyle = '#000'
  c.fillRect(0, 0, WIDTH, HEIGHT)
  ellipse(WIDTH / 2, HEIGHT * 0.47, WIDTH * 0.5, HEIGHT * 0.5, [[0, 'rgb(125 44 222 / 0.6)'], [0.48, 'rgb(77 18 144 / 0.34)'], [1, 'rgb(40 8 80 / 0)']])
  c.drawImage(grain, 0, 0)
  c.drawImage(robot.canvas, 0, 0)
  c.drawImage(mask, 0, 0)
  const file = await new Promise<Blob>((done) => picture.toBlob((blob) => done(blob!), 'image/jpeg', 0.97))
  await fetch(`http://localhost:5199/${String(i).padStart(4, '0')}.jpg`, { method: 'POST', body: file })
  if (i % 20 === 0) status.textContent = `${i} of ${FRAMES}`
}
status.textContent = 'Done'
