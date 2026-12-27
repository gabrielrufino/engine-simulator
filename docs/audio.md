# Áudio

## Web Audio API

O áudio é gerado proceduralmente usando Web Audio API com osciladores.

## Como funciona

### Osciladores

Usamos osciladores para gerar o som base do motor:

- **Frequência** — Mapeada ao RPM do motor
  - Idle (800 RPM) → ~80 Hz (grave)
  - Redline (7000 RPM) → ~400 Hz (agudo)
  - Fórmula: `frequency = 50 + (rpm / 8000) * 350`

- **Ganho (volume)** — Mapeado ao throttle
  - Throttle 0% → volume baixo
  - Throttle 100% → volume alto

### Filtros

Adicionamos filtros para tornar o som mais realista:

- **Low-pass filter** — Suaviza o som, remove frequências muito altas
- **Frequency:** Mapeada ao RPM (mais RPM = mais agudo)

### Tipos de motor

Cada tipo de motor tem uma "assinatura" sonora:

- **1 cilindro** — Som mais irregular, vibração
- **I4** — Som balanceado, comum
- **V6** — Som mais suave, mais cilindros
- **V8** — Som grave e potente, característico

## Estados sonoros

| Estado | Som |
|---|---|
| Desligado | Silêncio |
| Starter | Som de motor de partida girando |
| Idle | Ronco grave contínuo |
| Accelerating | Ronco sobe de tom e volume |
| Redline | Som agudo, intenso |

## Mute

Pressione `M` para mutar/desmutar o áudio. O estado é persistido na sessão.
