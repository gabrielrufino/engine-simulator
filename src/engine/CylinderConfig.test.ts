import { describe, expect, it } from 'vitest'
import { ENGINE_CONFIGS, getEngineConfig } from './CylinderConfig'

describe('cylinderConfig', () => {
  describe('engineConfigs', () => {
    it('should have 4 engine types', () => {
      expect(Object.keys(ENGINE_CONFIGS)).toHaveLength(4)
      expect(ENGINE_CONFIGS).toHaveProperty('1cyl')
      expect(ENGINE_CONFIGS).toHaveProperty('I4')
      expect(ENGINE_CONFIGS).toHaveProperty('V6')
      expect(ENGINE_CONFIGS).toHaveProperty('V8')
    })

    it('should have correct cylinder counts', () => {
      expect(ENGINE_CONFIGS['1cyl'].cylinders).toBe(1)
      expect(ENGINE_CONFIGS.I4.cylinders).toBe(4)
      expect(ENGINE_CONFIGS.V6.cylinders).toBe(6)
      expect(ENGINE_CONFIGS.V8.cylinders).toBe(8)
    })

    it('should have correct angles for V engines', () => {
      expect(ENGINE_CONFIGS['1cyl'].angle).toBe(0)
      expect(ENGINE_CONFIGS.I4.angle).toBe(0)
      expect(ENGINE_CONFIGS.V6.angle).toBe(60)
      expect(ENGINE_CONFIGS.V8.angle).toBe(90)
    })

    it('should have valid firing orders', () => {
      expect(ENGINE_CONFIGS['1cyl'].firingOrder).toEqual([1])
      expect(ENGINE_CONFIGS.I4.firingOrder).toEqual([1, 3, 4, 2])
      expect(ENGINE_CONFIGS.V6.firingOrder).toEqual([1, 4, 2, 5, 3, 6])
      expect(ENGINE_CONFIGS.V8.firingOrder).toEqual([1, 8, 4, 3, 6, 5, 7, 2])
    })

    it('should have increasing peak torque', () => {
      expect(ENGINE_CONFIGS['1cyl'].peakTorque).toBeLessThan(ENGINE_CONFIGS.I4.peakTorque)
      expect(ENGINE_CONFIGS.I4.peakTorque).toBeLessThan(ENGINE_CONFIGS.V6.peakTorque)
      expect(ENGINE_CONFIGS.V6.peakTorque).toBeLessThan(ENGINE_CONFIGS.V8.peakTorque)
    })

    it('should have increasing peak HP', () => {
      expect(ENGINE_CONFIGS['1cyl'].peakHp).toBeLessThan(ENGINE_CONFIGS.I4.peakHp)
      expect(ENGINE_CONFIGS.I4.peakHp).toBeLessThan(ENGINE_CONFIGS.V6.peakHp)
      expect(ENGINE_CONFIGS.V6.peakHp).toBeLessThan(ENGINE_CONFIGS.V8.peakHp)
    })

    it('should have consistent RPM values', () => {
      for (const config of Object.values(ENGINE_CONFIGS)) {
        expect(config.maxRpm).toBe(8000)
        expect(config.idleRpm).toBe(800)
        expect(config.redlineRpm).toBe(7000)
      }
    })
  })

  describe(getEngineConfig.name, () => {
    it('should return correct config for each type', () => {
      expect(getEngineConfig('1cyl')).toBe(ENGINE_CONFIGS['1cyl'])
      expect(getEngineConfig('I4')).toBe(ENGINE_CONFIGS.I4)
      expect(getEngineConfig('V6')).toBe(ENGINE_CONFIGS.V6)
      expect(getEngineConfig('V8')).toBe(ENGINE_CONFIGS.V8)
    })
  })
})
