import type { EngineConfig } from './types'
import * as PIXI from 'pixi.js'

const COLOR_PISTON = 0x00E5FF
const COLOR_CYLINDER_WALL = 0x444444
const COLOR_CYLINDER_INTERIOR = 0x1A1A1A
const COLOR_BLOCK = 0x2A2A2A
const COLOR_ROD = 0xAAAAAA
const COLOR_CRANK = 0xCCCCCC
const COLOR_CRANK_CENTER = 0xFFFFFF
const COLOR_PIN = 0x888888

export class EngineRenderer {
  private app: PIXI.Application
  private container: PIXI.Container
  private pistons: PIXI.Graphics[] = []
  private cylinders: PIXI.Graphics[] = []
  private connectingRods: PIXI.Graphics[] = []
  private engineBlock!: PIXI.Graphics
  private crankshaft!: PIXI.Graphics
  private config: EngineConfig
  private crankAngle: number = 0
  private engineCenterX: number = 0
  private engineTopY: number = 0
  private phaseOffsets: number[] = []

  constructor(app: PIXI.Application, config: EngineConfig) {
    this.app = app
    this.config = config
    this.container = new PIXI.Container()
    this.app.stage.addChild(this.container)
    this.setupEngine()
  }

  private setupEngine(): void {
    this.container.removeChildren()
    this.pistons = []
    this.cylinders = []
    this.connectingRods = []
    this.crankAngle = 0

    // Precompute phase offsets for each cylinder based on firing order
    this.phaseOffsets = Array.from({ length: this.config.cylinders }, (_, i) => {
      const firingIndex = this.config.firingOrder.indexOf(i + 1)
      return (firingIndex / this.config.cylinders) * Math.PI * 2
    })

    this.engineCenterX = this.app.screen.width / 2

    // Calcular altura total do motor para centralização vertical
    const cylH = this.config.type === 'V6' || this.config.type === 'V8' ? 110 : 130
    const blockH = 50
    const flywheelOffset = 60
    const totalHeight = cylH + blockH + flywheelOffset
    const dashboardHeight = 160
    const availableHeight = this.app.screen.height - dashboardHeight
    this.engineTopY = (availableHeight - totalHeight) / 2

    this.engineBlock = new PIXI.Graphics()
    this.container.addChild(this.engineBlock)

    if (this.config.type === 'V6' || this.config.type === 'V8') {
      this.setupVEngine()
    }
    else {
      this.setupInlineEngine()
    }

    this.crankshaft = new PIXI.Graphics()
    this.container.addChild(this.crankshaft)
  }

  private setupInlineEngine(): void {
    const spacing = 90
    const cylW = 70
    const cylH = 130
    const pistonW = 50
    const pistonH = 35
    const rodLen = 60

    // Engine block base
    const blockWidth = spacing * this.config.cylinders + 40
    const blockHeight = 50
    this.engineBlock
      .rect(
        this.engineCenterX - blockWidth / 2,
        this.engineTopY + cylH,
        blockWidth,
        blockHeight,
      )
      .fill(COLOR_BLOCK)

    for (let i = 0; i < this.config.cylinders; i++) {
      const x = this.engineCenterX - ((this.config.cylinders - 1) * spacing) / 2 + i * spacing
      const y = this.engineTopY

      // Cylinder interior (fundo escuro)
      const cylinder = new PIXI.Graphics()
      cylinder
        .rect(0, 0, cylW - 8, cylH)
        .fill(COLOR_CYLINDER_INTERIOR)
      // Cylinder wall (borda)
      cylinder
        .rect(0, 0, cylW - 8, cylH)
        .stroke({ width: 4, color: COLOR_CYLINDER_WALL })
      cylinder.x = x - (cylW - 8) / 2
      cylinder.y = y
      this.container.addChild(cylinder)
      this.cylinders.push(cylinder)

      // Piston
      const piston = new PIXI.Graphics()
      piston
        .rect(0, 0, pistonW, pistonH)
        .fill(COLOR_PISTON)
      piston.x = x - pistonW / 2
      piston.y = y + cylH / 2 - pistonH / 2
      this.container.addChild(piston)
      this.pistons.push(piston)

      // Rod
      const rod = new PIXI.Graphics()
      rod.moveTo(pistonW / 2, 0)
        .lineTo(pistonW / 2, rodLen)
        .stroke({ width: 6, color: COLOR_ROD })
      rod.x = x - pistonW / 2
      rod.y = piston.y + pistonH
      this.container.addChild(rod)
      this.connectingRods.push(rod)
    }
  }

  private setupVEngine(): void {
    const spacing = 55
    const cylW = 60
    const cylH = 110
    const pistonW = 44
    const pistonH = 30
    const angle = this.config.angle
    const half = this.config.cylinders / 2

    // Engine block base
    const blockWidth = spacing * (half - 1) + 80
    const blockHeight = 60
    this.engineBlock
      .rect(
        this.engineCenterX - blockWidth / 2,
        this.engineTopY + 100,
        blockWidth,
        blockHeight,
      )
      .fill(COLOR_BLOCK)

    for (let i = 0; i < this.config.cylinders; i++) {
      const side = i < half ? -1 : 1
      const index = i < half ? i : i - half
      const baseAngle = side * (angle / 2)
      const offset = (index - (half - 1) / 2) * spacing

      const pivotX = this.engineCenterX + offset
      const pivotY = this.engineTopY + 80
      const angleRad = (baseAngle * Math.PI) / 180

      // Rotated container so children move along the cylinder bore axis
      const cylContainer = new PIXI.Container()
      cylContainer.x = pivotX
      cylContainer.y = pivotY
      cylContainer.rotation = angleRad

      // Cylinder interior (bottom at origin, extends upward)
      const cylinder = new PIXI.Graphics()
      cylinder
        .rect(-(cylW - 6) / 2, -cylH, cylW - 6, cylH)
        .fill(COLOR_CYLINDER_INTERIOR)
      // Cylinder wall
      cylinder
        .rect(-(cylW - 6) / 2, -cylH, cylW - 6, cylH)
        .stroke({ width: 4, color: COLOR_CYLINDER_WALL })
      cylContainer.addChild(cylinder)
      this.cylinders.push(cylinder)

      // Piston (moves along local Y axis within container)
      const piston = new PIXI.Graphics()
      piston
        .rect(-pistonW / 2, 0, pistonW, pistonH)
        .fill(COLOR_PISTON)
      piston.y = -(cylH + pistonH) / 2
      cylContainer.addChild(piston)
      this.pistons.push(piston)

      // Rod (follows piston within container)
      const rod = new PIXI.Graphics()
      rod.moveTo(0, 0)
        .lineTo(0, 50)
        .stroke({ width: 6, color: COLOR_ROD })
      rod.y = piston.y + pistonH
      cylContainer.addChild(rod)
      this.connectingRods.push(rod)

      this.container.addChild(cylContainer)
    }
  }

  update(rpm: number, deltaTime: number): void {
    const rps = rpm / 60
    this.crankAngle += rps * deltaTime * Math.PI * 2

    this.drawCrankshaft()

    for (let i = 0; i < this.pistons.length; i++) {
      const phaseOffset = this.phaseOffsets[i]
      const pistonOffset = Math.sin(this.crankAngle + phaseOffset) * 30

      if (this.config.type === 'V6' || this.config.type === 'V8') {
        const cylH = 110
        const pistonH = 30
        this.pistons[i].y = -(cylH + pistonH) / 2 + pistonOffset
        if (this.connectingRods[i]) {
          this.connectingRods[i].y = this.pistons[i].y + pistonH
        }
      }
      else {
        const cylH = 130
        const pistonH = 35
        this.pistons[i].y = this.cylinders[i].y + (cylH - pistonH) / 2 + pistonOffset
        if (this.connectingRods[i]) {
          this.connectingRods[i].y = this.pistons[i].y + pistonH
        }
      }
    }
  }

  private drawCrankshaft(): void {
    this.crankshaft.clear()

    const cx = this.engineCenterX
    const cy = this.engineTopY + 220
    const outerRadius = 55
    const innerRadius = 45
    const hubRadius = 18
    const teethCount = 36
    const toothDepth = 6

    this.crankshaft.x = cx
    this.crankshaft.y = cy
    this.crankshaft.rotation = this.crankAngle

    // Ring gear (dentes externos)
    for (let i = 0; i < teethCount; i++) {
      const angle = (i / teethCount) * Math.PI * 2
      const x1 = Math.cos(angle) * outerRadius
      const y1 = Math.sin(angle) * outerRadius
      const x2 = Math.cos(angle) * (outerRadius + toothDepth)
      const y2 = Math.sin(angle) * (outerRadius + toothDepth)

      this.crankshaft
        .moveTo(x1, y1)
        .lineTo(x2, y2)
        .stroke({ width: 4, color: COLOR_PIN })
    }

    // Outer ring body
    this.crankshaft
      .circle(0, 0, outerRadius)
      .stroke({ width: 3, color: COLOR_CRANK })

    // Main disc
    this.crankshaft
      .circle(0, 0, innerRadius)
      .fill(0x2A2A2A)

    // Ventilation/bolt holes
    const holeCount = 6
    const holeRadius = 5
    const holeDistance = 30
    for (let i = 0; i < holeCount; i++) {
      const angle = (i / holeCount) * Math.PI * 2
      const x = Math.cos(angle) * holeDistance
      const y = Math.sin(angle) * holeDistance

      this.crankshaft
        .circle(x, y, holeRadius)
        .fill(0x1A1A1A)
      this.crankshaft
        .circle(x, y, holeRadius)
        .stroke({ width: 2, color: 0x555555 })
    }

    // Crankshaft arms + pins (firing order)
    for (let i = 0; i < this.config.cylinders; i++) {
      const angle = this.phaseOffsets[i]
      const x = Math.cos(angle) * 22
      const y = Math.sin(angle) * 22

      this.crankshaft
        .moveTo(0, 0)
        .lineTo(x, y)
        .stroke({ width: 5, color: 0x999999 })

      this.crankshaft
        .circle(x, y, 6)
        .fill(COLOR_CRANK)
    }

    // Center hub
    this.crankshaft
      .circle(0, 0, hubRadius)
      .fill(0x444444)
    this.crankshaft
      .circle(0, 0, hubRadius)
      .stroke({ width: 2, color: COLOR_CRANK })

    // Hub center dot
    this.crankshaft
      .circle(0, 0, 5)
      .fill(COLOR_CRANK_CENTER)
  }

  setConfig(config: EngineConfig): void {
    this.config = config
    this.setupEngine()
  }

  handleResize(): void {
    const savedAngle = this.crankAngle
    this.setupEngine()
    this.crankAngle = savedAngle
  }

  destroy(): void {
    this.container.destroy()
  }
}
