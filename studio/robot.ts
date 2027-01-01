import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, CanvasTexture, CircleGeometry, Color, DirectionalLight, Euler,
  Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SpotLight, SRGBColorSpace, Vector2, Vector3,
  WebGLRenderer,
} from 'three'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import modelFile from './model/hexapod.glb?url'
import { legs as urdfLegs, solveLeg } from './leg'

// The real hexapod: its CAD shapes, joints and limits come from the URDF (see build-model.py).
// Planted feet stay fixed on the floor, and each leg finds its three joint angles by inverse kinematics.
// Two groups of three legs take turns (tripod gait).

const LILAC = 0xd9c2ff
const VIOLET = 0xb25cff

const SCALE = 5.4 // scene units in one metre
const BODY_HEIGHT = 0.172 * SCALE
const FOOT_CIRCLE = 0.366 * SCALE
const SWING_TIME = 0.44
const SWING_HEIGHT = 0.045 * SCALE
const TOP_SPEED = 0.16 * SCALE
const PRINTS = 60

// The three legs that swing together. The other three carry the body.
const firstGroup = [7, 10, 11]
const legs = urdfLegs.map((joints) => {
  const angle = Math.atan2(joints.waist.xyz[1], joints.waist.xyz[0])
  return {
    joints,
    group: firstGroup.includes(joints.id) ? 0 : 1,
    // The URDF has x forward and y left. The scene has z forward and x left.
    home: new Vector3(Math.sin(angle) * FOOT_CIRCLE, 0, Math.cos(angle) * FOOT_CIRCLE),
    foot: new Vector3(),
    lift: new Vector3(),
  }
})

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

function floorTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')!
  const light = c.createRadialGradient(256, 256, 0, 256, 256, 256)
  light.addColorStop(0, 'rgba(142, 58, 228, 0.62)')
  light.addColorStop(0.35, 'rgba(88, 29, 148, 0.4)')
  light.addColorStop(1, 'rgba(0, 0, 0, 0)')
  c.fillStyle = light
  c.fillRect(0, 0, 512, 512)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function glowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')!
  const glow = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  glow.addColorStop(0, '#fff')
  glow.addColorStop(0.16, '#fff')
  glow.addColorStop(0.24, 'rgba(255, 255, 255, 0.42)')
  glow.addColorStop(1, 'transparent')
  c.fillStyle = glow
  c.fillRect(0, 0, 128, 128)
  return new CanvasTexture(canvas)
}

// Lights that only show up as reflections in the metal.
function studioLights(renderer: WebGLRenderer) {
  const room = new Scene()
  const panel = (color: number, power: number, size: [number, number, number], at: [number, number, number]) => {
    const light = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }))
    light.position.set(...at)
    room.add(light)
  }
  panel(VIOLET, 18, [7, 0.5, 2], [6, 6, -5])
  panel(VIOLET, 14, [0.5, 6, 6], [-9, 3, 0])
  panel(LILAC, 8, [5, 0.3, 1.5], [0, 8, 4])
  panel(LILAC, 5, [0.4, 4, 4], [9, 2, 3])
  panel(VIOLET, 8, [8, 1, 0.5], [0, 1, 10])
  const generator = new PMREMGenerator(renderer)
  const texture = generator.fromScene(room, 0.02).texture
  generator.dispose()
  return texture
}

export type Robot = { canvas: HTMLCanvasElement; step(dt: number): void }

/** LOOP is the time in seconds after which the walk repeats itself. */
export async function createRobot(width: number, height: number, LOOP: number): Promise<Robot> {
  const shapes = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelFile)).scene
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  scene.environment = studioLights(renderer)
  const camera = new PerspectiveCamera(32, 1, 0.1, 60)

  const key = new DirectionalLight(0xf1e8ff, 3.2)
  key.position.set(3, 8, 4)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 })
  key.shadow.radius = 6
  const right = new SpotLight(0xc44dff, 300, 0, 0.7, 0.7)
  right.position.set(7, 6, -6)
  const left = new SpotLight(VIOLET, 320, 0, 0.7, 0.7)
  left.position.set(-8, 5, -3)
  scene.add(key, right, left)

  const materials: Record<string, MeshStandardMaterial> = {
    black: new MeshStandardMaterial({ color: 0x25212d, metalness: 0.6, roughness: 0.4 }),
    grey: new MeshStandardMaterial({ color: 0x77708a, metalness: 0.45, roughness: 0.45 }),
    plate: new MeshStandardMaterial({ color: 0x9a3fe0, metalness: 0.3, roughness: 0.4 }),
    steel: new MeshStandardMaterial({ color: 0xcfc4e6, metalness: 1, roughness: 0.28 }),
  }
  // Shapes are named after their link and material, such as hip_plate
  const link = (name: string) => {
    const group = new Group()
    for (const shape of shapes.children) {
      const [owner, material] = shape.name.split('_')
      if (owner !== name) continue
      const copy = shape.clone()
      copy.traverse((part) => {
        if (part instanceof Mesh) Object.assign(part, { material: materials[material], castShadow: true, receiveShadow: true })
      })
      group.add(copy)
    }
    return group
  }

  const body = new Group()
  const urdf = link('base')
  urdf.matrixAutoUpdate = false
  urdf.matrix.set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1).scale(new Vector3(SCALE, SCALE, SCALE))
  body.add(urdf)
  scene.add(body)

  // One chain of joints per leg: waist, hip, knee
  const chains = legs.map(({ joints }) => {
    let parent = urdf
    return (['waist', 'hip', 'knee'] as const).map((name) => {
      const { xyz, rpy, axis } = joints[name]
      const origin = new Group()
      origin.position.fromArray(xyz)
      origin.setRotationFromEuler(new Euler(rpy[0], rpy[1], rpy[2], 'ZYX'))
      const moving = link(name)
      origin.add(moving)
      parent.add(origin)
      parent = moving
      return { moving, axis: new Vector3().fromArray(axis) }
    })
  })

  const floor = new Mesh(new PlaneGeometry(13, 13), new MeshBasicMaterial({ map: floorTexture(), transparent: true, depthWrite: false, toneMapped: false }))
  floor.rotation.x = -Math.PI / 2
  const shade = new Mesh(new PlaneGeometry(22, 22), new ShadowMaterial({ opacity: 0.6, depthWrite: false }))
  shade.rotation.x = -Math.PI / 2
  shade.position.y = 0.004
  shade.receiveShadow = true
  scene.add(floor, shade)

  // Every landing leaves a glowing print that fades
  const prints = new InstancedMesh(
    new CircleGeometry(0.42, 32).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ map: glowTexture(), transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }),
    PRINTS,
  )
  prints.frustumCulled = false
  prints.renderOrder = 2
  const printAge = new Float32Array(PRINTS).fill(99)
  let nextPrint = 0
  const matrix = new Matrix4()
  const tint = new Color()
  for (let i = 0; i < PRINTS; i++) prints.setMatrixAt(i, matrix.makeTranslation(0, -50, 0))
  scene.add(prints)

  // Walking state
  const at = new Vector2(0.6, -0.2)
  const goal = new Vector2()
  let heading = -0.9
  const velocity = new Vector2()
  let turn = 0
  let step = 1
  let group = 0
  let walking = false
  let clock = 0

  const toWorld = (local: Vector3, out: Vector3, x = at.x, z = at.y, angle = heading) =>
    out.set(x + local.x * Math.cos(angle) + local.z * Math.sin(angle), local.y, z - local.x * Math.sin(angle) + local.z * Math.cos(angle))

  const land = (foot: Vector3) => {
    prints.setMatrixAt(nextPrint, matrix.makeTranslation(foot.x, 0.008, foot.z))
    prints.instanceMatrix.needsUpdate = true
    printAge[nextPrint] = 0
    nextPrint = (nextPrint + 1) % PRINTS
  }

  const target = new Vector3()
  function advance(dt: number) {
    clock += dt
    // A slow figure of eight
    const a = (clock / LOOP) * Math.PI * 2
    goal.set(Math.cos(a) * 0.6, Math.sin(a * 2) * 0.5 - 0.1)
    const dx = goal.x - at.x
    const dz = goal.y - at.y
    const distance = Math.hypot(dx, dz)
    const go = distance > 0.25
    // Six legs can walk in any direction, so the body moves at once and turns on the way
    const error = wrap(Math.atan2(dx, dz) - heading)
    const pace = go ? (TOP_SPEED * Math.min(1, distance)) / distance : 0
    const ease = Math.min(1, dt * 4)
    velocity.x += (dx * pace - velocity.x) * ease
    velocity.y += (dz * pace - velocity.y) * ease
    turn += ((go ? clamp(error * 1.6, -0.9, 0.9) : 0) - turn) * ease
    heading = wrap(heading + turn * dt)
    at.addScaledVector(velocity, dt)

    if (!walking) {
      // Start a new swing only when the body moves or a foot is out of place
      const moving = velocity.length() > 0.04 || Math.abs(turn) > 0.08
      const misplaced = legs.some((leg) => leg.group === group && toWorld(leg.home, target).distanceTo(leg.foot) > 0.08)
      if (moving || misplaced) {
        walking = true
        step = 0
        for (const leg of legs) if (leg.group === group) leg.lift.copy(leg.foot)
      } else group = 1 - group
    }
    if (walking) {
      step = Math.min(1, step + dt / SWING_TIME)
      const ahead = (1 - step) * SWING_TIME + SWING_TIME / 2
      const angle = heading + turn * ahead
      const x = at.x + velocity.x * ahead
      const z = at.y + velocity.y * ahead
      const travel = (1 - Math.cos(Math.PI * step)) / 2
      for (const leg of legs) {
        if (leg.group !== group) continue
        toWorld(leg.home, target, x, z, angle)
        leg.foot.lerpVectors(leg.lift, target, travel)
        leg.foot.y = SWING_HEIGHT * Math.sin(Math.PI * step)
        if (step === 1) {
          leg.foot.y = 0
          land(leg.foot)
        }
      }
      if (step === 1) {
        walking = false
        group = 1 - group
      }
    }
    for (let i = 0; i < PRINTS; i++) printAge[i] += dt
  }

  function pose() {
    const height = BODY_HEIGHT + (walking ? Math.sin(Math.PI * step) * 0.03 : 0)
    body.position.set(at.x, height, at.y)
    body.rotation.y = heading
    legs.forEach((leg, i) => {
      const dx = leg.foot.x - at.x
      const dz = leg.foot.z - at.y
      const left = dx * Math.cos(heading) - dz * Math.sin(heading)
      const forward = dx * Math.sin(heading) + dz * Math.cos(heading)
      const angles = solveLeg(leg.joints, [forward / SCALE, left / SCALE, (leg.foot.y - height) / SCALE])
      chains[i].forEach(({ moving, axis }, j) => moving.quaternion.setFromAxisAngle(axis, angles[j]))
    })
    for (let i = 0; i < PRINTS; i++) prints.setColorAt(i, tint.set(0xb366ff).multiplyScalar(Math.max(0, 1 - printAge[i] / 3.6) ** 1.6))
    if (prints.instanceColor) prints.instanceColor.needsUpdate = true
  }

  const draw = () => {
    pose()
    renderer.render(scene, camera)
  }

  renderer.setSize(width, height)
  camera.aspect = width / height
  // Far enough back that the whole walk fits
  const back = Math.max(8.2, 6.7 / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect))
  camera.position.set(0, back * 0.4, back)
  camera.lookAt(0, 0.85, 0)
  camera.updateProjectionMatrix()

  for (const leg of legs) toWorld(leg.home, leg.foot)
  return {
    canvas: renderer.domElement,
    step(dt) {
      advance(dt)
      draw()
    },
  }
}
