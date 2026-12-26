import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { contactApi } from './server/contact.mjs'

export default defineConfig({
  plugins: [vue(), {
    name: 'crewlink-forms',
    configureServer(server) { server.middlewares.use(contactApi) },
    configurePreviewServer(server) { server.middlewares.use(contactApi) },
  }],
})
