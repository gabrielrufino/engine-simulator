export type EngineType = '1cyl' | 'I4' | 'V6' | 'V8'

export type Gear = 'N' | 1 | 2 | 3 | 4 | 5 | 6

export type EngineState = 'off' | 'starting' | 'idle' | 'running' | 'redline'

export interface EngineConfig {
  type: EngineType
  cylinders: number
  angle: number
  firingOrder: number[]
  peakTorque: number
  peakTorqueRpm: number
  peakHp: number
  maxRpm: number
  idleRpm: number
  redlineRpm: number
}

export interface EngineStateData {
  running: boolean
  rpm: number
  throttle: number
  gear: Gear
  clutchEngaged: boolean
  speed: number
  engineType: EngineType
  starterActive: boolean
  state: EngineState
  hpMotor: number
  hpRoda: number
}
