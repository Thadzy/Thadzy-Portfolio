import model from './model/hexapod.json' with { type: 'json' }

// Joint angles for one leg of the real hexapod, from the sizes in its URDF.
// Every leg has three joints: the waist turns it sideways, the hip lifts the thigh, the knee bends the shin.

export type Leg = (typeof model.legs)[number]
export type Angles = [waist: number, hip: number, knee: number]
export type Point = [x: number, y: number, z: number]

export const legs: Leg[] = model.legs

const clamp = (value: number, [low, high]: number[]) => Math.min(high, Math.max(low, value))

/** Where the foot should be (metres, in the body frame of the URDF) to the three joint angles in radians. */
export function solveLeg(leg: Leg, [x, y, z]: Point): Angles {
  const [thighX, thighY] = leg.knee.xyz
  const thigh = Math.hypot(thighX, thighY)
  const thighAtZero = Math.atan2(thighY, thighX)
  const shin = -leg.foot.xyz[1]

  // Into the frame of the waist joint
  const yaw = leg.waist.rpy[2]
  const dx = x - leg.waist.xyz[0]
  const dy = y - leg.waist.xyz[1]
  const out = dx * Math.cos(yaw) + dy * Math.sin(yaw)
  const side = dy * Math.cos(yaw) - dx * Math.sin(yaw)

  // Two-link triangle in the plane of the leg, with the knee pointing up. All three axes are negative in the URDF.
  const reach = Math.hypot(out, side) - leg.hip.xyz[0]
  const height = z - leg.waist.xyz[2]
  const distance = clamp(Math.hypot(reach, height), [shin - thigh + 1e-4, shin + thigh - 1e-4])
  const inner = Math.acos((thigh ** 2 + distance ** 2 - shin ** 2) / (2 * thigh * distance))
  const thighAngle = Math.atan2(height, reach) + inner
  const shinAngle = Math.atan2(height - thigh * Math.sin(thighAngle), reach - thigh * Math.cos(thighAngle))
  const hip = thighAtZero - thighAngle
  return [
    clamp(-Math.atan2(side, out), leg.waist.limit),
    clamp(hip, leg.hip.limit),
    clamp(-Math.PI / 2 - hip - shinAngle, leg.knee.limit),
  ]
}
