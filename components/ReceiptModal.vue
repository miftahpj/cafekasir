<template>
  <!-- Backdrop -->
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden">
      <!-- Overlay -->
      <div
        class="absolute inset-0 bg-black/70 backdrop-blur-sm"
        @click="$emit('close')"
      />

      <!-- Modal Card -->
      <div class="relative bg-white rounded-xl shadow-2xl w-full max-w-xs overflow-hidden">

        <!-- Header -->
        <div class="bg-black px-5 py-4 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span class="text-white text-sm tracking-wider font-light">Transaksi Berhasil</span>
          </div>
          <button
            @click="$emit('close')"
            class="text-white/50 hover:text-white text-xl leading-none transition-colors"
            aria-label="Tutup"
          >×</button>
        </div>

        <!-- Receipt Preview -->
        <div class="p-5 max-h-[60vh] overflow-y-auto bg-neutral-50">
          <div class="bg-white border border-dashed border-neutral-300 rounded p-4 shadow-sm">
            <ReceiptContent :transaction="transaction" />
          </div>
        </div>

        <!-- Actions -->
        <div class="px-5 py-4 bg-white border-t border-neutral-100 flex gap-2">
          <button
            @click="handlePrint"
            class="flex-1 bg-black text-white py-2.5 rounded-lg text-sm tracking-widest uppercase font-medium hover:bg-neutral-800 active:bg-neutral-900 transition-colors flex items-center justify-center gap-2"
          >
            <span>🖨</span>
            <span>Cetak Struk</span>
          </button>
          <button
            @click="$emit('close')"
            class="px-4 py-2.5 border border-neutral-200 rounded-lg text-sm text-neutral-600 hover:border-neutral-400 hover:text-black transition-colors"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>

    <!-- Print-only area (hidden on screen) -->
    <div class="hidden print:block print:fixed print:inset-0 print:z-[9999]">
      <ReceiptContent :transaction="transaction" />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
defineEmits<{ close: [] }>()

defineProps<{
  transaction: {
    id?:        number
    noAntrian:  number
    buyerName:  string
    cashier?:   string
    tanggal?:   string | Date
    totalPrice: number | string
    items: Array<{
      menuId?:     number
      menuName?:   string
      quantity:    number
      unitPrice?:  number
    }>
  }
}>()

const handlePrint = () => window.print()
</script>
