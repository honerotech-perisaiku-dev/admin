import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Proxy /api → beta API (mengatasi CORS saat dev/preview lokal;
// di deployment produksi, set VITE_API_BASE atau atur reverse-proxy serupa)
const proxy = {
  '/api': {
    target: 'https://beta-api-talenta.honerotech.com',
    changeOrigin: true,
    secure: true,
    // Backend menolak Origin luar (CORS 403) — buang header origin/referer saat proxy
    configure: proxy => {
      proxy.on('proxyReq', proxyReq => {
        proxyReq.removeHeader('origin')
        proxyReq.removeHeader('referer')
      })
    },
  },
}

export default defineConfig({
  plugins: [vue()],
  server: { proxy },
  preview: { proxy },
})
