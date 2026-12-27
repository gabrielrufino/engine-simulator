# Física da simulação

## RPM

O RPM é calculado baseado no throttle (acelerador):

```typescript
targetRpm = idleRpm + throttle * (maxRpm - idleRpm)
```

O RPM atual se move gradualmente em direção ao target (inércia simulada).

- **Idle:** ~800 RPM (motor ligado, sem acelerar)
- **Redline:** ~7000 RPM (limite, faixa vermelha)
- **Max:** 8000 RPM

## Velocidade

A velocidade é calculada a partir do RPM e da marcha:

```typescript
gearRatio = GEAR_RATIOS[gear]
wheelRpm = rpm / (gearRatio * FINAL_DRIVE_RATIO)
speed = wheelRpm * tireCircumference * 60 / 1000
```

### Relações de marcha

| Marcha | Ratio | km/h a 7000 RPM |
|---|---|---|
| N | 0 | 0 |
| 1 | 3.5 | ~30 |
| 2 | 2.1 | ~50 |
| 3 | 1.4 | ~75 |
| 4 | 1.0 | ~105 |
| 5 | 0.8 | ~130 |
| 6 | 0.65 | ~160 |

## HP (Horsepower)

### HP no Motor (Bruto)

Potência gerada pelo motor:

```typescript
torque = peakTorque * throttle * torqueFactor(rpm)
hpMotor = (torque * rpm) / 7127
```

A curva de torque varia com o RPM, atingindo pico no `peakTorqueRpm`.

### HP na Roda (Líquido)

Potência que chega às rodas (após perdas):

```typescript
if (gear === 'N' || !clutchEngaged) {
  hpRoda = 0
}
else {
  hpRoda = hpMotor * 0.85 // 15% de perda na transmissão
}
```

## Embreagem e Neutro

- **Embreagem solta:** Motor desacoplado da transmissão, velocidade = 0
- **Embreagem engatada:** Motor acoplado, velocidade proporcional ao RPM × marcha
- **Neutro:** Mesma coisa que embreagem solta — motor desacoplado
