<template>
  <div id="thermal-receipt" class="font-mono text-[11px] leading-relaxed text-black bg-white w-full">

    <!-- ── HEADER ──────────────────────────────────────────── -->
    <div class="text-center mb-3">
      <p class="receipt-title font-bold text-[13px] tracking-widest">☕ CAFÉ POS</p>
      <p class="text-[10px] text-neutral-500 mt-0.5">Jl. Contoh No. 123, Jakarta</p>
      <p class="text-[10px] text-neutral-500">Telp: 021-00000000</p>
    </div>

    <div class="border-t border-dashed border-black/60 my-2" />

    <!-- ── NOMOR ANTRIAN (besar) ───────────────────────────── -->
    <div class="text-center my-3">
      <p class="text-[10px] text-neutral-500 tracking-widest uppercase">No. Antrian</p>
      <p class="receipt-queue font-bold text-[32px] tracking-widest leading-none mt-1">
        {{ padQueue(transaction.noAntrian) }}
      </p>
    </div>

    <div class="border-t border-dashed border-black/60 my-2" />

    <!-- ── META INFO ───────────────────────────────────────── -->
    <div class="space-y-0.5 text-[10px] mb-2">
      <div class="flex justify-between">
        <span class="text-neutral-500">Pembeli</span>
        <span class="font-medium">{{ transaction.buyerName }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-neutral-500">Kasir</span>
        <span>{{ transaction.cashier || 'Admin' }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-neutral-500">Tanggal</span>
        <span>{{ formatDateShort(transaction.tanggal || new Date()) }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-neutral-500">Waktu</span>
        <span>{{ timeNow }}</span>
      </div>
    </div>

    <div class="border-t border-dashed border-black/60 my-2" />

    <!-- ── ITEM LIST ───────────────────────────────────────── -->
    <div class="space-y-1.5 mb-2">
      <div v-for="item in transaction.items" :key="item.menuId || item.menu_id">
        <div class="flex justify-between">
          <span class="flex-1 pr-1 truncate">{{ item.menuName || item.menu_name }}</span>
          <span class="shrink-0">{{ formatRp(item.quantity * (item.unitPrice || item.unit_price)) }}</span>
        </div>
        <div class="text-neutral-400 text-[9px] pl-1">
          {{ item.quantity }} × {{ formatRp(item.unitPrice || item.unit_price) }}
        </div>
      </div>
    </div>

    <div class="border-t border-black my-2" />

    <!-- ── TOTAL ───────────────────────────────────────────── -->
    <div class="flex justify-between items-center my-2">
      <span class="receipt-total font-bold text-[12px] tracking-wider">TOTAL</span>
      <span class="receipt-total font-bold text-[12px]">{{ formatRp(transaction.totalPrice) }}</span>
    </div>

    <div class="border-t border-dashed border-black/60 my-2" />

    <!-- ── FOOTER ──────────────────────────────────────────── -->
    <div class="text-center text-[10px] text-neutral-500 mt-3 space-y-0.5">
      <p>★ Terima kasih telah berkunjung! ★</p>
      <p>Simpan struk ini sebagai</p>
      <p>bukti pembayaran Anda.</p>
      <p class="mt-2 text-[9px]">— café pos v1.0 —</p>
    </div>

  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  transaction: {
    id?:         number
    noAntrian:   number
    buyerName:   string
    cashier?:    string
    tanggal?:    string | Date
    totalPrice:  number | string
    items:       Array<{
      menuId?:    number
      menu_id?:   number
      menuName?:  string
      menu_name?: string
      quantity:   number
      unitPrice?: number
      unit_price?: number
    }>
  }
}>()

const { formatRp, formatDateShort, padQueue } = useFormatters()

const timeNow = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
</script>
