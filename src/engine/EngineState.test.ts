import { describe, expect, it } from 'vitest'
import { EngineStateManager } from './EngineState'

describe(EngineStateManager.name, () => {
  describe('constructor', () => {
    it('should initialize with default state', () => {
      const manager = new EngineStateManager()
      const state = manager.getState()

      expect(state.running).toBe(false)
      expect(state.rpm).toBe(0)
      expect(state.throttle).toBe(0)
      expect(state.gear).toBe('N')
      expect(state.clutchEngaged).toBe(false)
      expect(state.speed).toBe(0)
      expect(state.engineType).toBe('I4')
      expect(state.starterActive).toBe(false)
      expect(state.state).toBe('off')
      expect(state.hpMotor).toBe(0)
      expect(state.hpRoda).toBe(0)
    })

    it('should initialize with specified engine type', () => {
      const manager = new EngineStateManager('V8')
      const state = manager.getState()
      expect(state.engineType).toBe('V8')
    })
  })

  describe(EngineStateManager.prototype.setThrottle.name, () => {
    it('should set throttle value', () => {
      const manager = new EngineStateManager()
      manager.setThrottle(0.5)
      expect(manager.getState().throttle).toBe(0.5)
    })

    it('should clamp throttle to 0-1 range', () => {
      const manager = new EngineStateManager()
      manager.setThrottle(-0.5)
      expect(manager.getState().throttle).toBe(0)
      manager.setThrottle(1.5)
      expect(manager.getState().throttle).toBe(1)
    })
  })

  describe(EngineStateManager.prototype.setGear.name, () => {
    it('should set gear to neutral', () => {
      const manager = new EngineStateManager()
      manager.setGear('N')
      expect(manager.getState().gear).toBe('N')
    })

    it('should set gear to numeric values', () => {
      const manager = new EngineStateManager()
      manager.setGear(3)
      expect(manager.getState().gear).toBe(3)
    })
  })

  describe(EngineStateManager.prototype.setClutch.name, () => {
    it('should set clutch engaged', () => {
      const manager = new EngineStateManager()
      manager.setClutch(true)
      expect(manager.getState().clutchEngaged).toBe(true)
    })

    it('should set clutch disengaged', () => {
      const manager = new EngineStateManager()
      manager.setClutch(false)
      expect(manager.getState().clutchEngaged).toBe(false)
    })
  })

  describe(EngineStateManager.prototype.startEngine.name, () => {
    it('should activate starter', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      const state = manager.getState()
      expect(state.starterActive).toBe(true)
      expect(state.state).toBe('starting')
    })

    it('should not restart if already running', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      const rpmBefore = manager.getState().rpm
      manager.startEngine()
      expect(manager.getState().rpm).toBeGreaterThanOrEqual(rpmBefore)
    })
  })

  describe(EngineStateManager.prototype.stopEngine.name, () => {
    it('should stop the engine', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      manager.stopEngine()
      const state = manager.getState()
      expect(state.running).toBe(false)
      expect(state.starterActive).toBe(false)
      expect(state.state).toBe('off')
    })
  })

  describe(EngineStateManager.prototype.setEngineType.name, () => {
    it('should change engine type', () => {
      const manager = new EngineStateManager()
      manager.setEngineType('V6')
      expect(manager.getState().engineType).toBe('V6')
    })

    it('should stop engine and reset state when engine type changes', () => {
      const manager = new EngineStateManager('I4')
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      manager.setClutch(true)
      manager.setGear(1)
      expect(manager.getState().running).toBe(true)
      expect(manager.getState().rpm).toBeGreaterThan(0)

      manager.setEngineType('V8')

      const state = manager.getState()
      expect(state.engineType).toBe('V8')
      expect(state.running).toBe(false)
      expect(state.rpm).toBe(0)
      expect(state.speed).toBe(0)
      expect(state.gear).toBe('N')
      expect(state.clutchEngaged).toBe(false)
      expect(state.state).toBe('off')
    })

    it('should not change anything when same engine type is set', () => {
      const manager = new EngineStateManager('I4')
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      const rpmBefore = manager.getState().rpm
      expect(rpmBefore).toBeGreaterThan(0)

      manager.setEngineType('I4')

      expect(manager.getState().rpm).toBe(rpmBefore)
      expect(manager.getState().running).toBe(true)
    })
  })

  describe(EngineStateManager.prototype.reset.name, () => {
    it('should reset all state', () => {
      const manager = new EngineStateManager()
      manager.setThrottle(0.8)
      manager.setGear(3)
      manager.setClutch(true)
      manager.startEngine()
      for (let i = 0; i < 50; i++) {
        manager.update(0.1)
      }

      manager.reset()
      const state = manager.getState()

      expect(state.running).toBe(false)
      expect(state.rpm).toBe(0)
      expect(state.throttle).toBe(0)
      expect(state.gear).toBe('N')
      expect(state.clutchEngaged).toBe(false)
      expect(state.speed).toBe(0)
      expect(state.starterActive).toBe(false)
      expect(state.state).toBe('off')
    })

    it('should preserve engine type after reset', () => {
      const manager = new EngineStateManager('V8')
      manager.reset()
      expect(manager.getState().engineType).toBe('V8')
    })
  })

  describe(EngineStateManager.prototype.update.name, () => {
    it('should increase RPM during starter', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      const rpmBefore = manager.getState().rpm
      manager.update(0.1)
      expect(manager.getState().rpm).toBeGreaterThan(rpmBefore)
    })

    it('should coast when clutch is disengaged instead of instantly stopping', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      manager.setThrottle(0.5)
      manager.setGear(1)
      manager.setClutch(true)
      for (let i = 0; i < 50; i++) {
        manager.update(0.1)
      }
      const speedBefore = manager.getState().speed
      expect(speedBefore).toBeGreaterThan(0)

      manager.setClutch(false)
      manager.update(0.1)
      const speedAfter = manager.getState().speed

      expect(speedAfter).toBeGreaterThan(0)
      expect(speedAfter).toBeLessThan(speedBefore)
    })

    it('should coast when in neutral', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      manager.setThrottle(0.5)
      manager.setGear(1)
      manager.setClutch(true)
      for (let i = 0; i < 50; i++) {
        manager.update(0.1)
      }
      const speedBefore = manager.getState().speed
      expect(speedBefore).toBeGreaterThan(0)

      manager.setGear('N')
      manager.update(0.1)
      const speedAfter = manager.getState().speed

      expect(speedAfter).toBeGreaterThan(0)
      expect(speedAfter).toBeLessThan(speedBefore)
    })

    it('should transition from starting to idle', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      const state = manager.getState()
      expect(state.running).toBe(true)
      expect(state.state).toBe('idle')
    })

    it('should update RPM based on throttle', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      manager.setThrottle(0.8)
      const rpmBefore = manager.getState().rpm
      for (let i = 0; i < 50; i++) {
        manager.update(0.1)
      }
      expect(manager.getState().rpm).toBeGreaterThan(rpmBefore)
    })

    it('should set redline state when RPM exceeds threshold', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      manager.setThrottle(1.0)
      for (let i = 0; i < 200; i++) {
        manager.update(0.1)
      }
      expect(manager.getState().state).toBe('redline')
    })

    it('should smoothly approach target speed when clutch engaged', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      manager.setThrottle(0.5)
      manager.setGear(1)
      manager.setClutch(true)
      for (let i = 0; i < 50; i++) {
        manager.update(0.1)
      }
      const speedAtClutch = manager.getState().speed

      // Speed should not jump instantly; it should move smoothly toward the target
      manager.setClutch(false)
      manager.update(0.1)
      const speedCoasting = manager.getState().speed
      expect(speedCoasting).toBeLessThan(speedAtClutch)

      manager.setClutch(true)
      manager.update(0.016) // single short frame
      const speedAfterReengage = manager.getState().speed
      // Speed should have moved toward the target but not snapped to it
      expect(speedAfterReengage).toBeGreaterThan(speedCoasting)
    })

    it('should calculate HP when engine running', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      manager.setThrottle(0.5)
      for (let i = 0; i < 50; i++) {
        manager.update(0.1)
      }
      expect(manager.getState().hpMotor).toBeGreaterThan(0)
    })

    it('should decrease RPM when engine stopped', () => {
      const manager = new EngineStateManager()
      manager.startEngine()
      for (let i = 0; i < 100; i++) {
        manager.update(0.1)
      }
      manager.stopEngine()
      const rpmBefore = manager.getState().rpm
      for (let i = 0; i < 50; i++) {
        manager.update(0.1)
      }
      expect(manager.getState().rpm).toBeLessThan(rpmBefore)
    })
  })

  describe(EngineStateManager.prototype.getState.name, () => {
    it('should return a copy of state', () => {
      const manager = new EngineStateManager()
      const state1 = manager.getState()
      manager.setThrottle(0.5)
      const state2 = manager.getState()
      expect(state1.throttle).toBe(0)
      expect(state2.throttle).toBe(0.5)
    })
  })
})
