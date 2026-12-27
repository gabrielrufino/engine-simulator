import type { EngineConfig, EngineType, Gear } from './engine/types'
import type { KeyAction } from './input/KeyboardInput'
import * as PIXI from 'pixi.js'
import { EngineAudio } from './audio/EngineAudio'
import { Dashboard } from './dashboard/Dashboard'
import { getEngineConfig } from './engine/CylinderConfig'
import { EngineRenderer } from './engine/EngineRenderer'
import { EngineStateManager } from './engine/EngineState'
import { KeyboardInput } from './input/KeyboardInput'
import { HelpOverlay } from './ui/HelpOverlay'

class App {
  private app: PIXI.Application
  private engine: EngineStateManager
  private keyboard: KeyboardInput
  private renderer!: EngineRenderer
  private dashboard: Dashboard
  private audio: EngineAudio
  private help: HelpOverlay
  private config: EngineConfig
  private lastTime: number = 0
  private throttle: number = 0
  private handleResize: () => void

  constructor() {
    this.app = new PIXI.Application()
    this.engine = new EngineStateManager('I4')
    this.keyboard = new KeyboardInput()

    const config = getEngineConfig('I4')
    this.dashboard = new Dashboard()
    this.audio = new EngineAudio(config)
    this.config = config

    this.help = new HelpOverlay()
    this.handleResize = () => this.renderer.handleResize()
  }

  async init(): Promise<void> {
    await this.app.init({
      background: '#0a0a0a',
      resizeTo: window,
    })

    document.getElementById('app')!.appendChild(this.app.canvas)

    this.renderer = new EngineRenderer(this.app, this.config)

    this.keyboard.init()
    this.keyboard.onAction(action => this.handleAction(action))

    this.audio.init()

    this.setupEngineSelect()
    this.setupResizeHandler()

    this.lastTime = performance.now()
    this.app.ticker.add(() => this.loop())
  }

  destroy(): void {
    this.help.destroy()
    this.keyboard.destroy()
    this.audio.destroy()
    this.renderer.destroy()
    this.dashboard.destroy()
    this.app.destroy()
    window.removeEventListener('resize', this.handleResize)
  }

  private handleEngineSelect(type: EngineType): void {
    this.engine.setEngineType(type)
    const config = getEngineConfig(type)
    this.renderer.setConfig(config)
    this.audio.setConfig(config)
    this.dashboard.setEngineType(type)
    this.throttle = 0
  }

  private setupEngineSelect(): void {
    const select = document.getElementById('engine-select') as HTMLSelectElement
    if (select) {
      select.addEventListener('change', (e) => {
        const type = (e.target as HTMLSelectElement).value as EngineType
        this.handleEngineSelect(type)
      })
    }
  }

  private setupResizeHandler(): void {
    window.addEventListener('resize', this.handleResize)
  }

  private handleAction(action: KeyAction): void {
    this.audio.resume()
    const state = this.engine.getState()

    switch (action) {
      case 'engine_start':
        this.engine.startEngine()
        break
      case 'engine_stop':
        this.engine.stopEngine()
        break
      case 'neutral':
        this.engine.setGear('N')
        break
      case 'gear_up':
        if (state.gear !== 'N' && state.gear < 6) {
          this.engine.setGear((state.gear + 1) as Gear)
        }
        else if (state.gear === 'N') {
          this.engine.setGear(1)
        }
        break
      case 'gear_down':
        if (state.gear !== 'N' && state.gear > 1) {
          this.engine.setGear((state.gear - 1) as Gear)
        }
        else if (state.gear === 1) {
          this.engine.setGear('N')
        }
        break
      case 'clutch':
        // Clutch is handled in loop() based on key state
        break
      case 'reset':
        this.engine.reset()
        this.throttle = 0
        break
      case 'mute':
        this.audio.toggleMute()
        break
      case 'select_engine_1':
        this.handleEngineSelect('1cyl')
        break
      case 'select_engine_2':
        this.handleEngineSelect('I4')
        break
      case 'select_engine_3':
        this.handleEngineSelect('V6')
        break
      case 'select_engine_4':
        this.handleEngineSelect('V8')
        break
    }
  }

  private loop(): void {
    const now = performance.now()
    const deltaTime = Math.min((now - this.lastTime) / 1000, 0.1)
    this.lastTime = now

    if (this.keyboard.isPressed('throttle_up')) {
      this.throttle = Math.min(1, this.throttle + deltaTime * 2)
    }
    else if (this.keyboard.isPressed('throttle_down')) {
      this.throttle = Math.max(0, this.throttle - deltaTime * 2)
    }
    else {
      this.throttle = Math.max(0, this.throttle - deltaTime * 0.5)
    }

    if (this.keyboard.isPressed('clutch')) {
      this.engine.setClutch(false)
    }
    else {
      this.engine.setClutch(true)
    }

    this.engine.setThrottle(this.throttle)
    this.engine.update(deltaTime)

    const state = this.engine.getState()

    this.renderer.update(state.rpm, deltaTime)
    this.dashboard.update(state)
    this.audio.update(state.rpm, state.throttle)
  }
}

const app = new App()
app.init().catch((error) => {
  console.error('Failed to initialize app:', error)
  document.body.innerHTML = '<div style="color: white; padding: 20px;">Failed to load application. Please check your browser compatibility.</div>'
})
