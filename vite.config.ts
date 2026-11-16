import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// base './' keeps the build portable: it can be dropped on any static host or sub-folder.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { environment: 'node' },
})
