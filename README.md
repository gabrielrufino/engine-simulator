# Engine Simulator

Simulador visual 2D de motores à combustão. Escolha entre 1 cilindro, 4 em linha, V6 ou V8. Acelere, troque marchas, ouça o motor — tudo pelo teclado.

## ▶️ Demo

[**engine-simulator.gabrielrufino.com**](https://engine-simulator.gabrielrufino.com/)

## 🎮 Controles

| Tecla | Ação |
|---|---|
| `W` / `↑` | Acelerar |
| `S` / `↓` | Desacelerar |
| `A` / `←` | Reduzir marcha |
| `D` / `→` | Aumentar marcha |
| `N` | Neutro |
| `E` | Ligar motor |
| `Q` | Desligar motor |
| `Space` | Embreagem |
| `R` | Reset |
| `M` | Mute/unmute |
| `H` | Mostrar/esconder ajuda |
| `1-4` | Selecionar tipo de motor |

## 📖 Documentação

- [Como funciona o motor](docs/how-it-works.md)
- [Tipos de motor](docs/engine-types.md)
- [Física da simulação](docs/physics.md)
- [Controles](docs/controls.md)
- [Áudio](docs/audio.md)

## 🛠️ Desenvolvimento

```bash
npm install
npm run prepare  # instala git hooks
npm run dev
```

## 🧪 Testes

```bash
npm run test              # roda testes
npm run test:coverage     # com coverage report
npm run test:mutation     # mutation testing
```

## 📦 Stack

- **PixiJS** — renderização WebGL
- **Vite** — build
- **TypeScript**
- **Web Audio API** — áudio procedural
- **Vitest** — testes
- **Stryker** — mutation testing
- **ESLint (antfu)** — linting
- **Husky** — git hooks

## 📄 Licença

[The Unlicense](LICENSE) — domínio público, faça o que quiser.
