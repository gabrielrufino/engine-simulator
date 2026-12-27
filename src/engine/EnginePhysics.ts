import type { EngineConfig, Gear } from './types'

export const GEAR_RATIOS: Record<string, number> = {
  N: 0,
  1: 3.5,
  2: 2.1,
  3: 1.4,
  4: 1.0,
  5: 0.8,
  6: 0.65,
}

export const FINAL_DRIVE_RATIO = 3.5
export const TIRE_DIAMETER = 0.6
export const TRANSMISSION_EFFICIENCY = 0.85
export const COAST_DECELERATION = 50 // km/h per second

export function calculateRpm(
  currentRpm: number,
  throttle: number,
  config: EngineConfig,
  deltaTime: number,
): number {
  const targetRpm = config.idleRpm + throttle * (config.maxRpm - config.idleRpm)
  const rpmDifference = targetRpm - currentRpm
  const rpmChange = rpmDifference * deltaTime * 2
  return Math.max(0, Math.min(config.maxRpm, currentRpm + rpmChange))
}

export function calculateSpeed(rpm: number, gear: Gear, clutchEngaged: boolean): number {
  if (gear === 'N' || !clutchEngaged) {
    return 0
  }

  const gearRatio = GEAR_RATIOS[gear] || 0
  if (gearRatio === 0) {
    return 0
  }

  const wheelRpm = rpm / (gearRatio * FINAL_DRIVE_RATIO)
  const wheelAngularVelocity = (wheelRpm * 2 * Math.PI) / 60
  const speedMps = wheelAngularVelocity * (TIRE_DIAMETER / 2)
  const speedKmh = speedMps * 3.6

  return speedKmh
}

export function calculateTorque(rpm: number, throttle: number, config: EngineConfig): number {
  const rpmRatio = rpm / config.peakTorqueRpm
  const torqueFactor = 1 - Math.abs(1 - rpmRatio) * 0.5
  return config.peakTorque * throttle * Math.max(0.3, torqueFactor)
}

export function calculateHpMotor(rpm: number, throttle: number, config: EngineConfig): number {
  const torque = calculateTorque(rpm, throttle, config)
  return (torque * rpm) / 7127
}

export function calculateHpRoda(
  hpMotor: number,
  clutchEngaged: boolean,
  gear: Gear,
): number {
  if (!clutchEngaged || gear === 'N') {
    return 0
  }
  return hpMotor * TRANSMISSION_EFFICIENCY
}
