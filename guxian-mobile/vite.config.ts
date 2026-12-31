import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

/**
 * 工人端手机网页版（H5）
 * - 开发端口 5175，/mini-api 代理到 mini-api 服务 8086
 * - 生产部署：nginx 托管 dist，并把 /mini-api/ 反向代理到 http://127.0.0.1:8086/
 *   详见 README.md
 */
const miniProxy = {
  '/mini-api': {
    target: 'http://127.0.0.1:8086',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/mini-api/, '')
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src')
      }
    },
    server: {
      port: 5175,
      host: '0.0.0.0',
      open: false,
      proxy: miniProxy
    },
    preview: {
      port: 5175,
      host: '0.0.0.0',
      proxy: miniProxy
    },
    define: {
      __APP_DEFAULT_API__: JSON.stringify(env.VITE_MINI_API_BASE || '/mini-api')
    },
    build: {
      outDir: 'dist',
      chunkSizeWarningLimit: 1500
    }
  }
})
