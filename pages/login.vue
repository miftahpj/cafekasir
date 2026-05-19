<template>
  <div class="min-h-screen bg-black flex items-center justify-center p-4">

    <!-- Background pattern -->
    <div class="absolute inset-0 opacity-[0.03]"
      style="background-image: radial-gradient(circle at 1px 1px, white 1px, transparent 0); background-size: 32px 32px;"
    />

    <div class="relative w-full max-w-sm">

      <!-- Brand -->
      <div class="text-center mb-10">
        <div class="inline-flex items-center justify-center w-16 h-16 border border-white/10 rounded-2xl mb-5 bg-white/5">
          <span class="text-3xl">☕</span>
        </div>
        <h1 class="text-white text-xl font-light tracking-[0.3em] uppercase">Café POS</h1>
        <p class="text-white/30 text-xs tracking-widest mt-2 uppercase">Point of Sale System</p>
      </div>

      <!-- Login Form -->
      <div class="bg-white/5 border border-white/10 rounded-2xl p-7">
        <form @submit.prevent="handleLogin" class="space-y-4" novalidate>

          <!-- Username -->
          <div>
            <label class="block text-white/40 text-[10px] tracking-[0.2em] uppercase mb-2">
              Username
            </label>
            <input
              v-model="form.username"
              type="text"
              autocomplete="username"
              spellcheck="false"
              :disabled="loading"
              class="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 focus:bg-white/8 transition-all disabled:opacity-50"
              placeholder="Masukkan username"
            />
          </div>

          <!-- Password -->
          <div>
            <label class="block text-white/40 text-[10px] tracking-[0.2em] uppercase mb-2">
              Password
            </label>
            <div class="relative">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                :disabled="loading"
                class="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 pr-10 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 focus:bg-white/8 transition-all disabled:opacity-50"
                placeholder="••••••••"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors text-xs"
              >
                {{ showPassword ? 'HIDE' : 'SHOW' }}
              </button>
            </div>
          </div>

          <!-- Error Message -->
          <Transition name="fade">
            <div v-if="error" class="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
              <p class="text-red-400 text-xs text-center">{{ error }}</p>
            </div>
          </Transition>

          <!-- Submit -->
          <button
            type="submit"
            :disabled="loading || !form.username || !form.password"
            class="w-full bg-white text-black font-medium py-3 rounded-lg text-sm tracking-[0.15em] uppercase hover:bg-white/90 active:bg-white/80 transition-all disabled:opacity-30 disabled:cursor-not-allowed mt-2 relative overflow-hidden"
          >
            <span v-if="!loading">Masuk</span>
            <span v-else class="flex items-center justify-center gap-2">
              <svg class="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Memproses...
            </span>
          </button>

        </form>
      </div>

      <!-- Footer Note -->
      <p class="text-white/20 text-[10px] text-center mt-6 tracking-widest">
        © {{ new Date().getFullYear() }} CAFÉ POS
      </p>

    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: false })

const form         = reactive({ username: '', password: '' })
const error        = ref('')
const loading      = ref(false)
const showPassword = ref(false)

const handleLogin = async () => {
  if (!form.username.trim() || !form.password.trim()) return
  error.value   = ''
  loading.value = true

  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body:   { username: form.username.trim(), password: form.password },
    })
    await navigateTo('/')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.data?.message || 'Login gagal. Periksa username dan password.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s, transform 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
