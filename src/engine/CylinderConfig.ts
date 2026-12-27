import type { EngineConfig, EngineType } from './types'

export const ENGINE_CONFIGS: Record<EngineType, EngineConfig> = {
  '1cyl': {
    type: '1cyl',
    cylinders: 1,
    angle: 0,
    firingOrder: [1],
    peakTorque: 15,
    peakTorqueRpm: 3500,
    peakHp: 8,
    maxRpm: 8000,
    idleRpm: 800,
    redlineRpm: 7000,
  },
  'I4': {
    type: 'I4',
    cylinders: 4,
    angle: 0,
    firingOrder: [1, 3, 4, 2],
    peakTorque: 200,
    peakTorqueRpm: 4000,
    peakHp: 120,
    maxRpm: 8000,
    idleRpm: 800,
    redlineRpm: 7000,
  },
  'V6': {
    type: 'V6',
    cylinders: 6,
    angle: 60,
    firingOrder: [1, 4, 2, 5, 3, 6],
    peakTorque: 320,
    peakTorqueRpm: 4500,
    peakHp: 220,
    maxRpm: 8000,
    idleRpm: 800,
    redlineRpm: 7000,
  },
  'V8': {
    type: 'V8',
    cylinders: 8,
    angle: 90,
    firingOrder: [1, 8, 4, 3, 6, 5, 7, 2],
    peakTorque: 500,
    peakTorqueRpm: 5000,
    peakHp: 380,
    maxRpm: 8000,
    idleRpm: 800,
    redlineRpm: 7000,
  },
}

export function getEngineConfig(type: EngineType): EngineConfig {
  return ENGINE_CONFIGS[type]
}
