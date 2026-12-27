import type { EngineConfig } from '../engine/types'

export class EngineAudio {
  private audioContext: AudioContext | null = null
  private oscillator: OscillatorNode | null = null
  private gainNode: GainNode | null = null
  private filterNode: BiquadFilterNode | null = null
  private isMuted: boolean = false
  private config: EngineConfig

  constructor(config: EngineConfig) {
    this.config = config
  }

  init(): void {
    this.audioContext = new AudioContext()
    this.oscillator = this.audioContext.createOscillator()
    this.gainNode = this.audioContext.createGain()
    this.filterNode = this.audioContext.createBiquadFilter()

    this.oscillator.type = this.getWaveformType()
    this.filterNode.type = 'lowpass'
    this.filterNode.frequency.value = 800

    this.oscillator.connect(this.filterNode)
    this.filterNode.connect(this.gainNode)
    this.gainNode.connect(this.audioContext.destination)

    this.gainNode.gain.value = 0
    this.oscillator.start()
  }

  private getWaveformType(): OscillatorType {
    switch (this.config.type) {
      case '1cyl':
        return 'sawtooth'
      case 'I4':
        return 'square'
      case 'V6':
        return 'triangle'
      case 'V8':
        return 'sawtooth'
      default:
        return 'square'
    }
  }

  update(rpm: number, throttle: number): void {
    if (!this.audioContext || !this.oscillator || !this.gainNode || !this.filterNode) {
      return
    }

    if (this.isMuted) {
      this.gainNode.gain.value = 0
      return
    }

    const frequency = 50 + (rpm / this.config.maxRpm) * 350
    this.oscillator.frequency.value = frequency

    const volume = 0.05 + throttle * 0.15
    this.gainNode.gain.value = volume

    const filterFreq = 400 + (rpm / this.config.maxRpm) * 1200
    this.filterNode.frequency.value = filterFreq
  }

  mute(): void {
    this.isMuted = true
    if (this.gainNode) {
      this.gainNode.gain.value = 0
    }
  }

  unmute(): void {
    this.isMuted = false
  }

  resume(): void {
    if (this.audioContext?.state === 'suspended') {
      this.audioContext.resume()
    }
  }

  toggleMute(): void {
    if (this.isMuted) {
      this.unmute()
    }
    else {
      this.mute()
    }
  }

  setConfig(config: EngineConfig): void {
    this.config = config
    if (this.oscillator) {
      this.oscillator.type = this.getWaveformType()
    }
  }

  destroy(): void {
    if (this.oscillator) {
      this.oscillator.stop()
      this.oscillator.disconnect()
    }
    if (this.gainNode) {
      this.gainNode.disconnect()
    }
    if (this.filterNode) {
      this.filterNode.disconnect()
    }
    if (this.audioContext) {
      this.audioContext.close()
    }
  }
}
