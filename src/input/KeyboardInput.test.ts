import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { KeyboardInput } from './KeyboardInput'

describe(KeyboardInput.name, () => {
  let keyboard: KeyboardInput

  beforeEach(() => {
    keyboard = new KeyboardInput()
    vi.useFakeTimers()
  })

  afterEach(() => {
    keyboard.destroy()
    vi.useRealTimers()
  })

  describe(KeyboardInput.prototype.init.name, () => {
    it('should add event listeners', () => {
      const addEventListenerSpy = vi.spyOn(window, 'addEventListener')
      keyboard.init()
      expect(addEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function))
      expect(addEventListenerSpy).toHaveBeenCalledWith('keyup', expect.any(Function))
      addEventListenerSpy.mockRestore()
    })
  })

  describe(KeyboardInput.prototype.destroy.name, () => {
    it('should remove event listeners', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener')
      keyboard.init()
      keyboard.destroy()
      expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function))
      expect(removeEventListenerSpy).toHaveBeenCalledWith('keyup', expect.any(Function))
      removeEventListenerSpy.mockRestore()
    })
  })

  describe(KeyboardInput.prototype.onAction.name, () => {
    it('should call callback when action is triggered', () => {
      const callback = vi.fn()
      keyboard.init()
      keyboard.onAction(callback)

      const event = new KeyboardEvent('keydown', { code: 'KeyW' })
      window.dispatchEvent(event)

      expect(callback).toHaveBeenCalledWith('throttle_up')
    })

    it('should call multiple callbacks', () => {
      const callback1 = vi.fn()
      const callback2 = vi.fn()
      keyboard.init()
      keyboard.onAction(callback1)
      keyboard.onAction(callback2)

      const event = new KeyboardEvent('keydown', { code: 'KeyW' })
      window.dispatchEvent(event)

      expect(callback1).toHaveBeenCalledWith('throttle_up')
      expect(callback2).toHaveBeenCalledWith('throttle_up')
    })
  })

  describe(KeyboardInput.prototype.isPressed.name, () => {
    it('should return true when key is pressed', () => {
      keyboard.init()
      const event = new KeyboardEvent('keydown', { code: 'KeyW' })
      window.dispatchEvent(event)

      expect(keyboard.isPressed('throttle_up')).toBe(true)
    })

    it('should return false when key is released', () => {
      keyboard.init()
      const downEvent = new KeyboardEvent('keydown', { code: 'KeyW' })
      window.dispatchEvent(downEvent)
      const upEvent = new KeyboardEvent('keyup', { code: 'KeyW' })
      window.dispatchEvent(upEvent)

      expect(keyboard.isPressed('throttle_up')).toBe(false)
    })

    it('should return false for unpressed keys', () => {
      keyboard.init()
      expect(keyboard.isPressed('throttle_up')).toBe(false)
    })
  })

  describe('key mapping', () => {
    it('should map throttle keys correctly', () => {
      const callback = vi.fn()
      keyboard.init()
      keyboard.onAction(callback)

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
      expect(callback).toHaveBeenCalledWith('throttle_up')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }))
      expect(callback).toHaveBeenCalledWith('throttle_up')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS' }))
      expect(callback).toHaveBeenCalledWith('throttle_down')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown' }))
      expect(callback).toHaveBeenCalledWith('throttle_down')
    })

    it('should map gear keys correctly', () => {
      const callback = vi.fn()
      keyboard.init()
      keyboard.onAction(callback)

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' }))
      expect(callback).toHaveBeenCalledWith('gear_up')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' }))
      expect(callback).toHaveBeenCalledWith('gear_up')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA' }))
      expect(callback).toHaveBeenCalledWith('gear_down')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft' }))
      expect(callback).toHaveBeenCalledWith('gear_down')
    })

    it('should map special keys correctly', () => {
      const callback = vi.fn()
      keyboard.init()
      keyboard.onAction(callback)

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyN' }))
      expect(callback).toHaveBeenCalledWith('neutral')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }))
      expect(callback).toHaveBeenCalledWith('clutch')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }))
      expect(callback).toHaveBeenCalledWith('engine_start')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ' }))
      expect(callback).toHaveBeenCalledWith('engine_stop')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM' }))
      expect(callback).toHaveBeenCalledWith('mute')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' }))
      expect(callback).toHaveBeenCalledWith('reset')
    })

    it('should map engine selection keys', () => {
      const callback = vi.fn()
      keyboard.init()
      keyboard.onAction(callback)

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1' }))
      expect(callback).toHaveBeenCalledWith('select_engine_1')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit2' }))
      expect(callback).toHaveBeenCalledWith('select_engine_2')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit3' }))
      expect(callback).toHaveBeenCalledWith('select_engine_3')

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit4' }))
      expect(callback).toHaveBeenCalledWith('select_engine_4')
    })
  })

  describe('key repeat handling', () => {
    it('should not trigger callback on key repeat', () => {
      const callback = vi.fn()
      keyboard.init()
      keyboard.onAction(callback)

      const event1 = new KeyboardEvent('keydown', { code: 'KeyW', repeat: false })
      window.dispatchEvent(event1)

      const event2 = new KeyboardEvent('keydown', { code: 'KeyW', repeat: true })
      window.dispatchEvent(event2)

      expect(callback).toHaveBeenCalledTimes(1)
    })
  })

  describe('unmapped keys', () => {
    it('should not trigger callback for unmapped keys', () => {
      const callback = vi.fn()
      keyboard.init()
      keyboard.onAction(callback)

      const event = new KeyboardEvent('keydown', { code: 'KeyX' })
      window.dispatchEvent(event)

      expect(callback).not.toHaveBeenCalled()
    })
  })

  describe('form element focus', () => {
    it('should not trigger callback when a select element is focused', () => {
      const select = document.createElement('select')
      document.body.appendChild(select)
      select.focus()

      const callback = vi.fn()
      keyboard.init()
      keyboard.onAction(callback)

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))

      expect(callback).not.toHaveBeenCalled()

      select.blur()
      select.remove()
    })

    it('should not trigger callback when an input element is focused', () => {
      const input = document.createElement('input')
      document.body.appendChild(input)
      input.focus()

      const callback = vi.fn()
      keyboard.init()
      keyboard.onAction(callback)

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))

      expect(callback).not.toHaveBeenCalled()

      input.blur()
      input.remove()
    })

    it('should return false for isPressed when a form element is focused', () => {
      const select = document.createElement('select')
      document.body.appendChild(select)

      keyboard.init()
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
      expect(keyboard.isPressed('throttle_up')).toBe(true)

      select.focus()
      expect(keyboard.isPressed('throttle_up')).toBe(false)

      select.blur()
      select.remove()
    })
  })

  describe('window blur', () => {
    it('should clear pressed keys when window loses focus', () => {
      keyboard.init()

      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
      expect(keyboard.isPressed('throttle_up')).toBe(true)

      window.dispatchEvent(new Event('blur'))
      expect(keyboard.isPressed('throttle_up')).toBe(false)
    })

    it('should remove blur event listener on destroy', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener')
      keyboard.init()
      keyboard.destroy()
      expect(removeEventListenerSpy).toHaveBeenCalledWith('blur', expect.any(Function))
      removeEventListenerSpy.mockRestore()
    })
  })
})
