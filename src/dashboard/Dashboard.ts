import type { EngineStateData } from '../engine/types'

export class Dashboard {
  private container: HTMLElement
  private rpmValue: HTMLElement
  private speedValue: HTMLElement
  private gearValue: HTMLElement
  private throttleValue: HTMLElement
  private hpMotorValue: HTMLElement
  private hpRodaValue: HTMLElement
  private stateIndicator: HTMLElement

  constructor(containerId: string = 'dashboard') {
    const container = document.getElementById(containerId)
    if (!container) {
      throw new Error(`Dashboard container #${containerId} not found`)
    }
    this.container = container

    this.rpmValue = this.queryRequired('[data-rpm]')
    this.speedValue = this.queryRequired('[data-speed]')
    this.gearValue = this.queryRequired('[data-gear]')
    this.throttleValue = this.queryRequired('[data-throttle]')
    this.hpMotorValue = this.queryRequired('[data-hp-motor]')
    this.hpRodaValue = this.queryRequired('[data-hp-roda]')
    this.stateIndicator = this.queryRequired('[data-state]')
  }

  private queryRequired(selector: string): HTMLElement {
    const element = this.container.querySelector(selector)
    if (!element) {
      throw new Error(`Required element '${selector}' not found in dashboard`)
    }
    return element as HTMLElement
  }

  update(state: EngineStateData): void {
    this.rpmValue.textContent = Math.round(state.rpm).toString()
    this.speedValue.textContent = Math.round(state.speed).toString()
    this.gearValue.textContent = state.gear === 'N' ? 'N' : state.gear.toString()
    this.throttleValue.textContent = `${Math.round(state.throttle * 100)}%`
    this.hpMotorValue.textContent = Math.round(state.hpMotor).toString()
    this.hpRodaValue.textContent = Math.round(state.hpRoda).toString()
    this.stateIndicator.textContent = state.state.toUpperCase()
    this.stateIndicator.className = `state-indicator state-${state.state}`
  }

  setEngineType(type: string): void {
    const select = document.getElementById('engine-select') as HTMLSelectElement
    if (select) {
      select.value = type
    }
  }

  destroy(): void {
    this.container.style.display = 'none'
  }
}
