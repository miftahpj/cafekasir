<template>
  <div class="min-h-screen bg-neutral-100 flex flex-col">

    <!-- ══ TOPBAR ══════════════════════════════════════════════ -->
    <header class="bg-black text-white h-14 flex items-center justify-between px-6 shrink-0 sticky top-0 z-10">
      <div class="flex items-center gap-3">
        <NuxtLink
          to="/"
          class="text-white/40 hover:text-white transition-colors text-xs tracking-widest uppercase flex items-center gap-1"
        >
          <span>←</span>
          <span>Kasir</span>
        </NuxtLink>
        <span class="text-white/20">·</span>
        <span class="text-sm font-light tracking-[0.25em] uppercase text-white/80">Riwayat Transaksi</span>
      </div>
      <span class="text-white/30 text-xs hidden sm:block">{{ transactions?.length ?? 0 }} transaksi</span>
    </header>

    <!-- ══ CONTENT ══════════════════════════════════════════════ -->
    <div class="max-w-3xl mx-auto w-full px-4 py-6 space-y-3">

      <!-- Loading -->
      <template v-if="pending">
        <div
          v-for="n in 5"
          :key="n"
          class="bg-white rounded-xl border border-neutral-200 p-5 animate-pulse"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-neutral-200 rounded-xl" />
            <div class="flex-1 space-y-2">
              <div class="h-4 bg-neutral-200 rounded w-1/3" />
              <div class="h-3 bg-neutral-100 rounded w-1/4" />
            </div>
            <div class="h-5 bg-neutral-200 rounded w-24" />
          </div>
        </div>
      </template>

      <!-- Transaction Cards -->
      <template v-else>
        <div
          v-for="trx in transactions"
          :key="trx.id"
          class="bg-white rounded-xl border border-neutral-200 overflow-hidden hover:border-neutral-300 hover:shadow-sm transition-all"
        >
          <!-- Card Header -->
          <div
            class="flex items-center gap-4 px-5 py-4 cursor-pointer"
            @click="toggleExpand(trx.id)"
          >
            <!-- Queue Number -->
            <div class="w-12 h-12 bg-black rounded-xl flex items-center justify-center shrink-0">
              <span class="text-white font-bold text-sm tabular-nums">
                {{ padQueue(trx.noAntrian) }}
              </span>
            </div>

            <!-- Info -->
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-neutral-900 text-sm truncate">{{ trx.buyerName }}</p>
              <div class="flex items-center gap-2 mt-0.5">
                <span class="text-xs text-neutral-400">{{ formatDate(trx.createdAt) }}</span>
                <span class="text-neutral-200">·</span>
                <span class="text-xs text-neutral-400">{{ trx.details?.length ?? 0 }} item</span>
              </div>
            </div>

            <!-- Total -->
            <div class="text-right shrink-0">
              <p class="font-bold text-neutral-900 tabular-nums">{{ formatRp(trx.totalPrice) }}</p>
              <p class="text-[10px] text-neutral-400 mt-0.5">
                {{ expandedId === trx.id ? '▲ Tutup' : '▼ Detail' }}
              </p>
            </div>
          </div>

          <!-- Expandable Detail -->
          <Transition name="expand">
            <div v-if="expandedId === trx.id" class="border-t border-neutral-100">
              <!-- Items -->
              <div class="px-5 py-3 space-y-2">
                <div
                  v-for="detail in trx.details"
                  :key="detail.id"
                  class="flex justify-between items-start text-sm"
                >
                  <div class="flex-1 min-w-0">
                    <span class="text-neutral-800">{{ detail.menuName }}</span>
                    <span class="text-neutral-400 text-xs ml-2">×{{ detail.quantity }}</span>
                  </div>
                  <span class="text-neutral-700 tabular-nums shrink-0 ml-4">{{ formatRp(detail.subtotal) }}</span>
                </div>
              </div>

              <!-- Footer action -->
              <div class="px-5 py-3 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between">
                <span class="text-xs text-neutral-400">ID Transaksi: #{{ trx.id }}</span>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-semibold text-neutral-700">Total: {{ formatRp(trx.totalPrice) }}</span>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </template>

      <!-- Empty state -->
      <div v-if="!pending && !transactions?.length" class="flex flex-col items-center justify-center py-24 text-neutral-400">
        <span class="text-5xl mb-4">📭</span>
        <p class="text-sm font-medium">Belum ada transaksi</p>
        <p class="text-xs mt-1">Transaksi akan muncul di sini setelah checkout</p>
        <NuxtLink to="/" class="mt-4 text-xs text-black underline">Mulai transaksi →</NuxtLink>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
const { formatRp, formatDate, padQueue } = useFormatters()

const { data: transactions, pending } = await useFetch('/api/transactions')

const expandedId = ref<number | null>(null)

const toggleExpand = (id: number) => {
  expandedId.value = expandedId.value === id ? null : id
}
</script>

<style scoped>
.expand-enter-active, .expand-leave-active {
  transition: all 0.2s ease;
  overflow: hidden;
}
.expand-enter-from, .expand-leave-to {
  opacity: 0;
  max-height: 0;
}
.expand-enter-to, .expand-leave-from {
  opacity: 1;
  max-height: 500px;
}
</style>
