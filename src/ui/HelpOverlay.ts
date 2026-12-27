import { isFormElementFocused } from '../utils/dom'

export class HelpOverlay {
  private container: HTMLElement
  private isVisible: boolean = false
  private handleKeyDown: (e: KeyboardEvent) => void

  constructor() {
    this.container = document.createElement('div')
    this.container.id = 'help-overlay'
    this.container.innerHTML = this.getHTML()
    this.container.classList.add('hidden')
    document.body.appendChild(this.container)

    this.handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyH' && !isFormElementFocused()) {
        this.toggle()
      }
    }
    window.addEventListener('keydown', this.handleKeyDown)
  }

  private getHTML(): string {
    return `
      <div class="help-content">
        <h2>CONTROLS</h2>
        <div class="help-grid">
          <div class="help-section">
            <h3>Engine</h3>
            <div class="help-item"><kbd>E</kbd> Start engine</div>
            <div class="help-item"><kbd>Q</kbd> Stop engine</div>
            <div class="help-item"><kbd>R</kbd> Reset</div>
          </div>
          <div class="help-section">
            <h3>Throttle</h3>
            <div class="help-item"><kbd>W</kbd> / <kbd>↑</kbd> Accelerate</div>
            <div class="help-item"><kbd>S</kbd> / <kbd>↓</kbd> Decelerate</div>
          </div>
          <div class="help-section">
            <h3>Gears</h3>
            <div class="help-item"><kbd>D</kbd> / <kbd>→</kbd> Gear up</div>
            <div class="help-item"><kbd>A</kbd> / <kbd>←</kbd> Gear down</div>
            <div class="help-item"><kbd>N</kbd> Neutral</div>
          </div>
          <div class="help-section">
            <h3>Other</h3>
            <div class="help-item"><kbd>Space</kbd> Clutch</div>
            <div class="help-item"><kbd>M</kbd> Mute/Unmute</div>
            <div class="help-item"><kbd>H</kbd> Toggle help</div>
          </div>
        </div>
        <p class="help-close">Press <kbd>H</kbd> to close</p>
      </div>
    `
  }

  toggle(): void {
    this.isVisible = !this.isVisible
    if (this.isVisible) {
      this.container.classList.remove('hidden')
    }
    else {
      this.container.classList.add('hidden')
    }
  }

  show(): void {
    this.isVisible = true
    this.container.classList.remove('hidden')
  }

  hide(): void {
    this.isVisible = false
    this.container.classList.add('hidden')
  }

  destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown)
    this.container.remove()
  }
}
