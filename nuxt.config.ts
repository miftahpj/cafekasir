import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  devtools: { enabled: true },
  ssr: true,
  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || '',
    jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    public: {},
  },

  router: {
    middleware: ['auth'],
  },

  nitro: {
    experimental: {
      wasm: true,
    },
  },

  compatibilityDate: '2024-11-01',
})
