import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  test: {
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'src/main.ts',
        'src/**/*.test.ts',
        'src/**/types.ts',
        'src/engine/EngineRenderer.ts',
        'src/dashboard/**',
        'src/ui/**',
        'src/audio/**',
        '.impeccable/**',
        'docs/**',
        'coverage/**',
        'dist/**',
        'node_modules/**',
        'eslint.config.js',
        'vite.config.ts',
        'vitest.config.ts',
        'commitlint.config.js',
        'stryker.config.json',
        '**/*.config.*',
      ],
      thresholds: {
        lines: 90,
        branches: 90,
        functions: 90,
        statements: 90,
      },
    },
  },
})
