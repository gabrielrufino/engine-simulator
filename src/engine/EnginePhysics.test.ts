import { describe, expect, it } from 'vitest'
import { getEngineConfig } from './CylinderConfig'
import {
  calculateHpMotor,
  calculateHpRoda,
  calculateRpm,
  calculateSpeed,
  calculateTorque,
} from './EnginePhysics'

describe('enginePhysics', () => {
  const config = getEngineConfig('I4')

  describe(calculateRpm.name, () => {
    it('should increase RPM when target is higher', () => {
      const currentRpm = 800
      const throttle = 0.5
      const deltaTime = 0.1
      const newRpm = calculateRpm(currentRpm, throttle, config, deltaTime)
      expect(newRpm).toBeGreaterThan(currentRpm)
    })

    it('should decrease RPM when target is lower', () => {
      const currentRpm = 5000
      const throttle = 0
      const deltaTime = 0.1
      const newRpm = calculateRpm(currentRpm, throttle, config, deltaTime)
      expect(newRpm).toBeLessThan(currentRpm)
    })

    it('should not exceed max RPM', () => {
      const currentRpm = 7500
      const throttle = 1.0
      const deltaTime = 1.0
      const newRpm = calculateRpm(currentRpm, throttle, config, deltaTime)
      expect(newRpm).toBeLessThanOrEqual(config.maxRpm)
    })

    it('should not go below 0 RPM', () => {
      const currentRpm = 100
      const throttle = 0
      const deltaTime = 10.0
      const newRpm = calculateRpm(currentRpm, throttle, config, deltaTime)
      expect(newRpm).toBeGreaterThanOrEqual(0)
    })

    it('should converge to target RPM over time', () => {
      let currentRpm = 800
      const throttle = 0.5
      for (let i = 0; i < 100; i++) {
        currentRpm = calculateRpm(currentRpm, throttle, config, 0.1)
      }
      const targetRpm = config.idleRpm + throttle * (config.maxRpm - config.idleRpm)
      expect(currentRpm).toBeCloseTo(targetRpm, 0)
    })
  })

  describe(calculateSpeed.name, () => {
    it('should return 0 in neutral', () => {
      const speed = calculateSpeed(5000, 'N', true)
      expect(speed).toBe(0)
    })

    it('should return 0 when clutch is disengaged', () => {
      const speed = calculateSpeed(5000, 1, false)
      expect(speed).toBe(0)
    })

    it('should calculate speed based on RPM and gear', () => {
      const speed = calculateSpeed(5000, 1, true)
      expect(speed).toBeGreaterThan(0)
    })

    it('should have higher speed in higher gears at same RPM', () => {
      const speed1 = calculateSpeed(5000, 1, true)
      const speed2 = calculateSpeed(5000, 2, true)
      const speed3 = calculateSpeed(5000, 3, true)
      expect(speed2).toBeGreaterThan(speed1)
      expect(speed3).toBeGreaterThan(speed2)
    })

    it('should increase speed with RPM', () => {
      const speed1 = calculateSpeed(3000, 3, true)
      const speed2 = calculateSpeed(5000, 3, true)
      expect(speed2).toBeGreaterThan(speed1)
    })
  })

  describe(calculateTorque.name, () => {
    it('should return 0 when throttle is 0', () => {
      const torque = calculateTorque(4000, 0, config)
      expect(torque).toBe(0)
    })

    it('should be maximum near peak torque RPM', () => {
      const torqueAtPeak = calculateTorque(config.peakTorqueRpm, 1.0, config)
      const torqueAtLow = calculateTorque(1000, 1.0, config)
      const torqueAtHigh = calculateTorque(7000, 1.0, config)
      expect(torqueAtPeak).toBeGreaterThan(torqueAtLow)
      expect(torqueAtPeak).toBeGreaterThan(torqueAtHigh)
    })

    it('should scale with throttle', () => {
      const torque50 = calculateTorque(4000, 0.5, config)
      const torque100 = calculateTorque(4000, 1.0, config)
      expect(torque100).toBeGreaterThan(torque50)
    })
  })

  describe(calculateHpMotor.name, () => {
    it('should return 0 when throttle is 0', () => {
      const hp = calculateHpMotor(4000, 0, config)
      expect(hp).toBe(0)
    })

    it('should increase with RPM and throttle', () => {
      const hp1 = calculateHpMotor(3000, 0.5, config)
      const hp2 = calculateHpMotor(5000, 0.8, config)
      expect(hp2).toBeGreaterThan(hp1)
    })

    it('should be positive when throttle is applied', () => {
      const hp = calculateHpMotor(4000, 0.5, config)
      expect(hp).toBeGreaterThan(0)
    })
  })

  describe(calculateHpRoda.name, () => {
    it('should return 0 in neutral', () => {
      const hp = calculateHpRoda(100, true, 'N')
      expect(hp).toBe(0)
    })

    it('should return 0 when clutch is disengaged', () => {
      const hp = calculateHpRoda(100, false, 1)
      expect(hp).toBe(0)
    })

    it('should be 85% of motor HP when engaged', () => {
      const hpMotor = 100
      const hpRoda = calculateHpRoda(hpMotor, true, 1)
      expect(hpRoda).toBe(85)
    })

    it('should scale with motor HP', () => {
      const hpRoda50 = calculateHpRoda(50, true, 1)
      const hpRoda100 = calculateHpRoda(100, true, 1)
      expect(hpRoda100).toBeGreaterThan(hpRoda50)
    })
  })
})
