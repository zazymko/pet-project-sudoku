import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    // Suppress stderr output for expected WebGL errors in tests
    silent: false, // Keep false to see actual test failures
    onConsoleLog: (log, type) => {
      // Suppress console logs from Three.js in tests
      if (log.includes('Three.js') || log.includes('WebGL')) {
        return false
      }
    },
  },
})