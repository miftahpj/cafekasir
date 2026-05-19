<template>
  <div class="h-screen bg-neutral-100 flex flex-col overflow-hidden select-none">

    <!-- ══ TOPBAR ════════════════════════════════════════════ -->
    <header class="bg-black text-white h-14 flex items-center justify-between px-6 shrink-0 z-10">
      <div class="flex items-center gap-3">
        <span class="text-base">☕</span>
        <span class="text-sm font-light tracking-[0.25em] uppercase">Café POS</span>
        <span class="text-white/20 text-xs ml-2 hidden sm:block">{{ todayLabel }}</span>
      </div>

      <nav class="flex items-center gap-1">
        <NuxtLink
          to="/history"
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-all text-xs tracking-wider uppercase"
        >
          <span>📋</span>
          <span class="hidden sm:inline">Riwayat</span>
        </NuxtLink>
        <button
          @click="logout"
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-all text-xs tracking-wider uppercase"
        >
          <span>→</span>
          <span class="hidden sm:inline">Keluar</span>
        </button>
      </nav>
    </header>

    <!-- ══ MAIN LAYOUT ════════════════════════════════════════ -->
    <div class="flex flex-1 overflow-hidden">

      <!-- ── LEFT: MENU PANEL ───────────────────────────────── -->
      <main class="flex-1 flex flex-col overflow-hidden">

        <!-- Category Tabs + Search -->
        <div class="bg-white border-b border-neutral-200 px-5 py-3 flex items-center gap-3">
          <div class="flex gap-1.5">
            <button
              v-for="cat in categories"
              :key="cat.value"
              @click="activeCategory = cat.value"
              :class="[
                'px-4 py-1.5 rounded-full text-[11px] tracking-widest uppercase font-medium transition-all',
                activeCategory === cat.value
                  ? 'bg-black text-white shadow-sm'
                  : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200 hover:text-black'
              ]"
            >{{ cat.label }}</button>
          </div>

          <!-- Search -->
          <div class="ml-auto relative">
            <input
              v-model="searchQuery"
              placeholder="Cari menu..."
              class="bg-neutral-100 border-0 rounded-full px-4 py-1.5 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/10 w-40 transition-all focus:w-52"
            />
            <button
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black text-base leading-none"
            >×</button>
          </div>
        </div>

        <!-- Menu Grid -->
        <div class="flex-1 overflow-y-auto p-5">
          <!-- Loading skeleton -->
          <div v-if="menuPending" class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            <div
              v-for="n in 8"
              :key="n"
              class="bg-white rounded-xl p-4 border border-neutral-200 animate-pulse"
            >
              <div class="h-2 bg-neutral-200 rounded w-1/3 mb-3" />
              <div class="h-4 bg-neutral-200 rounded w-4/5 mb-2" />
              <div class="h-5 bg-neutral-100 rounded w-2/5" />
            </div>
          </div>

          <!-- Menu Cards -->
          <div v-else class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            <button
              v-for="menu in filteredMenus"
              :key="menu.id"
              @click="cart.addItem(menu)"
              :class="[
                'bg-white rounded-xl p-4 text-left transition-all active:scale-95 relative overflow-hidden group',
                'border focus:outline-none focus:ring-2 focus:ring-black/20',
                cart.getQty(menu.id) > 0
                  ? 'border-black/20 shadow-md ring-1 ring-black/5'
                  : 'border-neutral-200 hover:border-neutral-300 hover:shadow-sm'
              ]"
            >
              <!-- Category pill -->
              <span class="inline-block text-[9px] tracking-[0.15em] uppercase text-neutral-400 font-medium mb-1.5">
                {{ menu.category === 'food' ? '🍽 Makanan' : '☕ Minuman' }}
              </span>

              <p class="font-semibold text-neutral-900 text-sm leading-tight mb-1">{{ menu.name }}</p>

              <p v-if="menu.description" class="text-[10px] text-neutral-400 leading-tight mb-2 line-clamp-1">
                {{ menu.description }}
              </p>

              <p class="text-black font-bold text-base">{{ formatRp(menu.price) }}</p>

              <!-- Qty badge -->
              <Transition name="badge">
                <span
                  v-if="cart.getQty(menu.id) > 0"
                  class="absolute top-3 right-3 bg-black text-white text-[11px] font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-md"
                >{{ cart.getQty(menu.id) }}</span>
              </Transition>

              <!-- Hover add indicator -->
              <span class="absolute bottom-3 right-3 text-black/10 group-hover:text-black/30 transition-colors text-xl leading-none">+</span>
            </button>
          </div>

          <!-- Empty state -->
          <div v-if="!menuPending && !filteredMenus.length" class="flex flex-col items-center justify-center py-20 text-neutral-400">
            <span class="text-4xl mb-3">🔍</span>
            <p class="text-sm">Tidak ada menu ditemukan</p>
            <button @click="searchQuery = ''; activeCategory = 'all'" class="text-xs text-black underline mt-2">Reset filter</button>
          </div>
        </div>
      </main>

      <!-- ── RIGHT: CART SIDEBAR ────────────────────────────── -->
      <aside class="w-80 xl:w-96 bg-black flex flex-col shrink-0 relative">

        <!-- Cart Header -->
        <div class="px-5 py-4 border-b border-white/10">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-white text-xs font-light tracking-[0.25em] uppercase">Pesanan</h2>
            <span class="text-white/40 text-xs bg-white/10 px-2 py-0.5 rounded-full">
              {{ cart.itemCount.value }} item
            </span>
          </div>

          <!-- Buyer Name -->
          <div class="relative">
            <input
              v-model="buyerName"
              maxlength="50"
              placeholder="Nama pembeli..."
              class="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none focus:border-white/30 transition-all"
            />
            <span v-if="buyerName" class="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 text-[10px]">
              {{ buyerName.length }}/50
            </span>
          </div>
        </div>

        <!-- Cart Items -->
        <div class="flex-1 overflow-y-auto px-5 py-3">
          <TransitionGroup name="cart-item" tag="div" class="space-y-px">

            <div
              v-for="item in cart.items.value"
              :key="item.menuId"
              class="group flex items-center gap-2 py-3 border-b border-white/5"
            >
              <!-- Item info -->
              <div class="flex-1 min-w-0 pr-1">
                <p class="text-white text-sm leading-tight truncate">{{ item.menuName }}</p>
                <p class="text-white/40 text-xs mt-0.5">{{ formatRp(item.unitPrice) }}</p>
              </div>

              <!-- Qty Controls -->
              <div class="flex items-center gap-1 shrink-0">
                <button
                  @click="cart.removeItem(item.menuId)"
                  class="w-7 h-7 rounded-lg border border-white/15 flex items-center justify-center text-white/50 hover:text-white hover:border-white/40 hover:bg-white/10 transition-all text-base leading-none"
                  aria-label="Kurangi"
                >−</button>
                <span class="text-white text-sm w-6 text-center tabular-nums font-medium">
                  {{ item.quantity }}
                </span>
                <button
                  @click="cart.addItem({ id: item.menuId, name: item.menuName, price: item.unitPrice })"
                  class="w-7 h-7 rounded-lg border border-white/15 flex items-center justify-center text-white/50 hover:text-white hover:border-white/40 hover:bg-white/10 transition-all"
                  aria-label="Tambah"
                >+</button>
              </div>

              <!-- Subtotal + Delete -->
              <div class="flex items-center gap-1 shrink-0">
                <span class="text-white text-sm w-20 text-right tabular-nums">
                  {{ formatRp(item.quantity * item.unitPrice) }}
                </span>
                <button
                  @click="cart.deleteItem(item.menuId)"
                  class="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all w-5 text-sm"
                  aria-label="Hapus item"
                >✕</button>
              </div>
            </div>

          </TransitionGroup>

          <!-- Empty cart -->
          <div v-if="!cart.items.value.length" class="flex flex-col items-center justify-center h-full py-16 text-white/20">
            <span class="text-4xl mb-3">🛒</span>
            <p class="text-sm">Keranjang kosong</p>
            <p class="text-xs mt-1">Pilih menu di sebelah kiri</p>
          </div>
        </div>

        <!-- Cart Footer -->
        <div class="px-5 py-4 border-t border-white/10">

          <!-- Subtotal breakdown (if > 1 item type) -->
          <div v-if="cart.items.value.length > 1" class="space-y-1 mb-3 pb-3 border-b border-white/10">
            <div class="flex justify-between text-white/40 text-xs">
              <span>Subtotal</span>
              <span class="tabular-nums">{{ formatRp(cart.total.value) }}</span>
            </div>
            <div class="flex justify-between text-white/40 text-xs">
              <span>Jumlah item</span>
              <span>{{ cart.itemCount.value }} pcs</span>
            </div>
          </div>

          <!-- Total -->
          <div class="flex justify-between items-center mb-4">
            <span class="text-white/50 text-xs tracking-widest uppercase">Total</span>
            <span class="text-white text-2xl font-bold tabular-nums">{{ formatRp(cart.total.value) }}</span>
          </div>

          <!-- Checkout Button -->
          <button
            @click="handleCheckout"
            :disabled="!cart.items.value.length || !buyerName.trim() || checkoutLoading"
            class="w-full bg-white text-black py-3.5 rounded-xl text-sm font-semibold tracking-widest uppercase hover:bg-neutral-100 active:bg-neutral-200 transition-all disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <template v-if="checkoutLoading">
              <svg class="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Memproses...
            </template>
            <template v-else>
              <span>💳</span>
              <span>Bayar & Cetak</span>
            </template>
          </button>

          <!-- Validation hint -->
          <p v-if="!buyerName.trim() && cart.items.value.length" class="text-white/25 text-[10px] text-center mt-2">
            Isi nama pembeli untuk melanjutkan
          </p>

          <!-- Clear cart -->
          <button
            v-if="cart.items.value.length"
            @click="cart.clearCart()"
            class="w-full text-white/20 text-[10px] tracking-widest uppercase hover:text-white/40 transition-colors py-2 mt-1"
          >
            Kosongkan keranjang
          </button>
        </div>

      </aside>
    </div>

    <!-- ══ RECEIPT MODAL ════════════════════════════════════════ -->
    <ReceiptModal
      v-if="lastTransaction"
      :transaction="lastTransaction"
      @close="lastTransaction = null"
    />

  </div>
</template>

<script setup lang="ts">
const cart            = useCart()
const { formatRp }    = useFormatters()

const buyerName       = ref('')
const activeCategory  = ref('all')
const searchQuery     = ref('')
const checkoutLoading = ref(false)
const lastTransaction = ref<any>(null)

// ── Fetch menus ─────────────────────────────────────────────
const { data: menuData, pending: menuPending } = await useFetch('/api/menus')

const categories = [
  { label: 'Semua',    value: 'all'   },
  { label: 'Makanan',  value: 'food'  },
  { label: 'Minuman',  value: 'drink' },
]

const filteredMenus = computed(() => {
  let list = (menuData.value as any[]) ?? []
  if (activeCategory.value !== 'all') {
    list = list.filter((m) => m.category === activeCategory.value)
  }
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter((m) => m.name.toLowerCase().includes(q))
  }
  return list
})

// ── Today label ─────────────────────────────────────────────
const todayLabel = new Date().toLocaleDateString('id-ID', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
})

// ── Checkout ─────────────────────────────────────────────────
const handleCheckout = async () => {
  if (!buyerName.value.trim() || !cart.items.value.length) return
  checkoutLoading.value = true

  try {
    const result = await $fetch('/api/transactions', {
      method: 'POST',
      body: {
        buyerName: buyerName.value.trim(),
        items:     cart.items.value,
      },
    }) as any

    lastTransaction.value = result.transaction
    cart.clearCart()
    buyerName.value = ''
  } catch (e: any) {
    alert('❌ ' + (e?.data?.statusMessage || e?.data?.message || 'Checkout gagal.'))
  } finally {
    checkoutLoading.value = false
  }
}

// ── Logout ────────────────────────────────────────────────────
const logout = async () => {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/login')
}
</script>

<style scoped>
.badge-enter-active, .badge-leave-active { transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); }
.badge-enter-from, .badge-leave-to { opacity: 0; transform: scale(0.5); }
</style>
