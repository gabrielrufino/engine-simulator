import { isFormElementFocused } from '../utils/dom'

export type KeyAction
  = | 'throttle_up'
    | 'throttle_down'
    | 'gear_up'
    | 'gear_down'
    | 'neutral'
    | 'clutch'
    | 'engine_start'
    | 'engine_stop'
    | 'mute'
    | 'reset'
    | 'select_engine_1'
    | 'select_engine_2'
    | 'select_engine_3'
    | 'select_engine_4'

type KeyCallback = (action: KeyAction) => void

const KEY_MAP: Record<string, KeyAction> = {
  KeyW: 'throttle_up',
  ArrowUp: 'throttle_up',
  KeyS: 'throttle_down',
  ArrowDown: 'throttle_down',
  KeyD: 'gear_up',
  ArrowRight: 'gear_up',
  KeyA: 'gear_down',
  ArrowLeft: 'gear_down',
  KeyN: 'neutral',
  Space: 'clutch',
  KeyE: 'engine_start',
  KeyQ: 'engine_stop',
  KeyM: 'mute',
  KeyR: 'reset',
  Digit1: 'select_engine_1',
  Digit2: 'select_engine_2',
  Digit3: 'select_engine_3',
  Digit4: 'select_engine_4',
}

const ACTION_TO_KEYS: Record<KeyAction, string[]> = Object.entries(KEY_MAP)
  .reduce((acc, [key, action]) => {
    acc[action] ??= []
    acc[action].push(key)
    return acc
  }, {} as Record<KeyAction, string[]>)

export class KeyboardInput {
  private callbacks: KeyCallback[] = []
  private pressedKeys: Set<string> = new Set()
  private handleKeyDown: (e: KeyboardEvent) => void
  private handleKeyUp: (e: KeyboardEvent) => void
  private handleBlur: () => void

  constructor() {
    this.handleKeyDown = this.onKeyDown.bind(this)
    this.handleKeyUp = this.onKeyUp.bind(this)
    this.handleBlur = this.onBlur.bind(this)
  }

  init(): void {
    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
    window.addEventListener('blur', this.handleBlur)
  }

  destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
    window.removeEventListener('blur', this.handleBlur)
    this.callbacks = []
    this.pressedKeys.clear()
  }

  onAction(callback: KeyCallback): void {
    this.callbacks.push(callback)
  }

  isPressed(action: KeyAction): boolean {
    if (isFormElementFocused())
      return false
    const keys = ACTION_TO_KEYS[action]
    return keys?.some(key => this.pressedKeys.has(key)) ?? false
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (e.repeat)
      return

    if (isFormElementFocused())
      return

    this.pressedKeys.add(e.code)
    const action = KEY_MAP[e.code]
    if (action) {
      e.preventDefault()
      this.notifyCallbacks(action)
    }
  }

  private onKeyUp(e: KeyboardEvent): void {
    this.pressedKeys.delete(e.code)
  }

  private onBlur(): void {
    this.pressedKeys.clear()
  }

  private notifyCallbacks(action: KeyAction): void {
    for (const callback of this.callbacks) {
      callback(action)
    }
  }
}
