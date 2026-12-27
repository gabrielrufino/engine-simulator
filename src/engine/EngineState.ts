import type { EngineStateData, EngineType, Gear } from './types'
import { getEngineConfig } from './CylinderConfig'
import {
  calculateHpMotor,
  calculateHpRoda,
  calculateRpm,
  calculateSpeed,
  COAST_DECELERATION,
} from './EnginePhysics'

export class EngineStateManager {
  private state: EngineStateData

  constructor(engineType: EngineType = 'I4') {
    this.state = {
      running: false,
      rpm: 0,
      throttle: 0,
      gear: 'N',
      clutchEngaged: false,
      speed: 0,
      engineType,
      starterActive: false,
      state: 'off',
      hpMotor: 0,
      hpRoda: 0,
    }
  }

  getState(): EngineStateData {
    return { ...this.state }
  }

  setThrottle(value: number): void {
    this.state.throttle = Math.max(0, Math.min(1, value))
  }

  setGear(gear: Gear): void {
    this.state.gear = gear
  }

  setClutch(engaged: boolean): void {
    this.state.clutchEngaged = engaged
  }

  startEngine(): void {
    if (this.state.running) {
      return
    }
    this.state.starterActive = true
    this.state.state = 'starting'
  }

  stopEngine(): void {
    this.state.running = false
    this.state.starterActive = false
    this.state.state = 'off'
  }

  setEngineType(type: EngineType): void {
    if (this.state.engineType === type)
      return
    this.state.engineType = type
    this.state.running = false
    this.state.starterActive = false
    this.state.rpm = 0
    this.state.speed = 0
    this.state.gear = 'N'
    this.state.throttle = 0
    this.state.clutchEngaged = false
    this.state.state = 'off'
    this.state.hpMotor = 0
    this.state.hpRoda = 0
  }

  reset(): void {
    this.state = {
      running: false,
      rpm: 0,
      throttle: 0,
      gear: 'N',
      clutchEngaged: false,
      speed: 0,
      engineType: this.state.engineType,
      starterActive: false,
      state: 'off',
      hpMotor: 0,
      hpRoda: 0,
    }
  }

  update(deltaTime: number): void {
    const config = getEngineConfig(this.state.engineType)

    if (this.state.starterActive) {
      this.state.rpm = Math.min(config.idleRpm, this.state.rpm + deltaTime * 500)
      if (this.state.rpm >= config.idleRpm * 0.9) {
        this.state.running = true
        this.state.starterActive = false
        this.state.state = 'idle'
      }
    }
    else if (this.state.running) {
      this.state.rpm = calculateRpm(
        this.state.rpm,
        this.state.throttle,
        config,
        deltaTime,
      )

      if (this.state.rpm >= config.redlineRpm) {
        this.state.state = 'redline'
      }
      else if (this.state.throttle < 0.1) {
        this.state.state = 'idle'
      }
      else {
        this.state.state = 'running'
      }
    }
    else {
      this.state.rpm = Math.max(0, this.state.rpm - deltaTime * 1000)
    }

    this.state.hpMotor = calculateHpMotor(
      this.state.rpm,
      this.state.throttle,
      config,
    )

    this.state.hpRoda = calculateHpRoda(
      this.state.hpMotor,
      this.state.clutchEngaged,
      this.state.gear,
    )

    if (this.state.clutchEngaged && this.state.gear !== 'N') {
      const targetSpeed = calculateSpeed(
        this.state.rpm,
        this.state.gear,
        true,
      )
      this.state.speed += (targetSpeed - this.state.speed) * deltaTime * 3
    }
    else {
      this.state.speed = Math.max(0, this.state.speed - COAST_DECELERATION * deltaTime)
    }
  }
}
