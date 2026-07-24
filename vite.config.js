import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import { resolve } from 'path'

export default defineConfig({
  plugins: [uni()],
  build: {
    outDir: resolve(__dirname, 'dist/build/mp-weixin'),
  },
})
