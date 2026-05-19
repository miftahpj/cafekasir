<template>
  <div class="min-h-screen bg-neutral-50 flex flex-col">

    <!-- ══ TOPBAR ════════════════════════════════════════════ -->
    <header class="bg-black text-white h-14 flex items-center justify-between px-6 shrink-0 sticky top-0 z-20">
      <div class="flex items-center gap-3">
        <span class="text-base">☕</span>
        <span class="text-sm font-light tracking-[0.25em] uppercase">Café POS</span>
        <span class="text-white/20 text-sm mx-1">·</span>
        <span class="text-white/60 text-xs tracking-widest uppercase">Admin</span>
      </div>
      <nav class="flex items-center gap-1">
        <NuxtLink
          to="/history"
          class="px-3 py-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-all text-xs tracking-wider uppercase"
        >📋 Riwayat</NuxtLink>
        <button
          @click="logout"
          class="px-3 py-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-all text-xs tracking-wider uppercase"
        >→ Keluar</button>
      </nav>
    </header>

    <!-- ══ PAGE HEADER ════════════════════════════════════════ -->
    <div class="bg-white border-b border-neutral-200 px-6 py-5">
      <div class="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-semibold text-neutral-900 tracking-tight">Manajemen Menu</h1>
          <p class="text-sm text-neutral-400 mt-0.5">
            {{ menuList.length }} menu terdaftar ·
            {{ menuList.filter(m => m.isAvailable).length }} aktif ·
            {{ menuList.filter(m => !m.isAvailable).length }} nonaktif
          </p>
        </div>

        <div class="flex items-center gap-2">
          <!-- Bulk delete button -->
          <Transition name="fade">
            <button
              v-if="selectedIds.size > 0"
              @click="confirmBulkDelete"
              class="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 transition-all"
            >
              <span>🗑</span>
              Hapus {{ selectedIds.size }} item
            </button>
          </Transition>

          <button
            @click="openCreate"
            class="flex items-center gap-2 px-4 py-2.5 bg-black text-white rounded-lg text-sm font-medium hover:bg-neutral-800 active:bg-neutral-900 transition-all"
          >
            <span class="text-base leading-none">+</span>
            Tambah Menu
          </button>
        </div>
      </div>
    </div>

    <!-- ══ FILTER & SEARCH BAR ════════════════════════════════ -->
    <div class="bg-white border-b border-neutral-100 px-6 py-3">
      <div class="max-w-6xl mx-auto flex flex-wrap items-center gap-3">

        <!-- Category Filter -->
        <div class="flex gap-1.5">
          <button
            v-for="cat in filterCategories"
            :key="cat.value"
            @click="filterCat = cat.value"
            :class="[
              'px-3 py-1.5 rounded-full text-[11px] tracking-widest uppercase font-medium transition-all',
              filterCat === cat.value
                ? 'bg-black text-white'
                : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
            ]"
          >{{ cat.label }}</button>
        </div>

        <!-- Availability Filter -->
        <div class="flex gap-1.5">
          <button
            v-for="av in filterAvail"
            :key="av.value"
            @click="filterStatus = av.value"
            :class="[
              'px-3 py-1.5 rounded-full text-[11px] tracking-widest uppercase font-medium transition-all',
              filterStatus === av.value
                ? 'bg-black text-white'
                : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
            ]"
          >{{ av.label }}</button>
        </div>

        <!-- Search -->
        <div class="ml-auto relative">
          <input
            v-model="searchQ"
            placeholder="Cari nama menu..."
            class="bg-neutral-100 rounded-full px-4 py-1.5 text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/10 w-44 transition-all focus:w-56"
          />
          <button
            v-if="searchQ"
            @click="searchQ = ''"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black text-base leading-none"
          >×</button>
        </div>

        <!-- Select All toggle -->
        <label class="flex items-center gap-2 text-xs text-neutral-500 cursor-pointer ml-1 select-none">
          <input
            type="checkbox"
            :checked="isAllSelected"
            :indeterminate="isIndeterminate"
            @change="toggleSelectAll"
            class="w-3.5 h-3.5 rounded accent-black cursor-pointer"
          />
          Pilih semua
        </label>
      </div>
    </div>

    <!-- ══ TABLE ══════════════════════════════════════════════ -->
    <div class="flex-1 px-6 py-5">
      <div class="max-w-6xl mx-auto">

        <!-- Loading -->
        <div v-if="loading" class="space-y-2">
          <div v-for="n in 6" :key="n" class="bg-white rounded-xl border border-neutral-200 p-4 animate-pulse flex items-center gap-4">
            <div class="w-4 h-4 bg-neutral-200 rounded" />
            <div class="w-10 h-10 bg-neutral-200 rounded-lg shrink-0" />
            <div class="flex-1 space-y-2">
              <div class="h-4 bg-neutral-200 rounded w-1/4" />
              <div class="h-3 bg-neutral-100 rounded w-1/3" />
            </div>
            <div class="h-4 bg-neutral-200 rounded w-20" />
            <div class="h-6 bg-neutral-100 rounded-full w-16" />
            <div class="flex gap-2">
              <div class="h-7 w-16 bg-neutral-100 rounded-lg" />
              <div class="h-7 w-16 bg-neutral-100 rounded-lg" />
            </div>
          </div>
        </div>

        <!-- Menu List -->
        <div v-else class="space-y-2">
          <TransitionGroup name="list">
            <div
              v-for="menu in filteredMenus"
              :key="menu.id"
              :class="[
                'bg-white rounded-xl border transition-all flex items-center gap-4 px-4 py-3.5 group',
                selectedIds.has(menu.id)
                  ? 'border-black/30 shadow-sm ring-1 ring-black/5'
                  : 'border-neutral-200 hover:border-neutral-300 hover:shadow-sm',
                !menu.isAvailable && 'opacity-60'
              ]"
            >
              <!-- Checkbox -->
              <input
                type="checkbox"
                :checked="selectedIds.has(menu.id)"
                @change="toggleSelect(menu.id)"
                class="w-4 h-4 rounded accent-black cursor-pointer shrink-0"
              />

              <!-- Category Icon -->
              <div class="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center shrink-0 text-lg">
                {{ menu.category === 'food' ? '🍽' : '☕' }}
              </div>

              <!-- Info -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <p class="font-semibold text-neutral-900 text-sm truncate">{{ menu.name }}</p>
                  <span :class="[
                    'text-[10px] px-2 py-0.5 rounded-full font-medium tracking-wide shrink-0',
                    menu.category === 'food'
                      ? 'bg-orange-50 text-orange-600'
                      : 'bg-blue-50 text-blue-600'
                  ]">{{ menu.category === 'food' ? 'Makanan' : 'Minuman' }}</span>
                </div>
                <p v-if="menu.description" class="text-xs text-neutral-400 truncate mt-0.5">{{ menu.description }}</p>
                <p v-else class="text-xs text-neutral-300 mt-0.5 italic">Tidak ada deskripsi</p>
              </div>

              <!-- Price -->
              <p class="font-bold text-neutral-900 tabular-nums text-sm shrink-0">{{ formatRp(menu.price) }}</p>

              <!-- Status Toggle -->
              <button
                @click="toggleAvailability(menu)"
                :title="menu.isAvailable ? 'Klik untuk nonaktifkan' : 'Klik untuk aktifkan'"
                :class="[
                  'shrink-0 px-3 py-1 rounded-full text-[11px] font-medium tracking-wide transition-all border',
                  menu.isAvailable
                    ? 'bg-green-50 text-green-700 border-green-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                    : 'bg-neutral-100 text-neutral-500 border-neutral-200 hover:bg-green-50 hover:text-green-600 hover:border-green-200'
                ]"
              >
                {{ menu.isAvailable ? '● Aktif' : '○ Nonaktif' }}
              </button>

              <!-- Actions -->
              <div class="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  @click="openEdit(menu)"
                  class="px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-100 text-neutral-600 hover:bg-black hover:text-white transition-all"
                >Edit</button>
                <button
                  @click="confirmDelete(menu)"
                  class="px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-100 text-neutral-600 hover:bg-red-500 hover:text-white transition-all"
                >Hapus</button>
              </div>
            </div>
          </TransitionGroup>

          <!-- Empty state -->
          <div v-if="!filteredMenus.length && !loading" class="flex flex-col items-center justify-center py-20 text-neutral-400">
            <span class="text-5xl mb-4">🍽</span>
            <p class="text-sm font-medium">Tidak ada menu ditemukan</p>
            <button @click="resetFilter" class="text-xs text-black underline mt-2">Reset filter</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ══ MODAL: TAMBAH / EDIT MENU ══════════════════════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="closeModal" />

          <!-- Modal -->
          <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

            <!-- Modal Header -->
            <div class="bg-black px-6 py-4 flex items-center justify-between">
              <h2 class="text-white text-sm font-light tracking-widest uppercase">
                {{ isEditing ? 'Edit Menu' : 'Tambah Menu Baru' }}
              </h2>
              <button @click="closeModal" class="text-white/40 hover:text-white text-xl leading-none transition-colors">×</button>
            </div>

            <!-- Modal Body -->
            <form @submit.prevent="submitMenu" class="px-6 py-5 space-y-4">

              <!-- Nama -->
              <div>
                <label class="block text-[11px] text-neutral-500 tracking-widest uppercase mb-1.5">Nama Menu <span class="text-red-400">*</span></label>
                <input
                  v-model="form.name"
                  type="text"
                  maxlength="100"
                  placeholder="contoh: Caffe Latte"
                  class="w-full border border-neutral-200 rounded-lg px-4 py-2.5 text-sm text-neutral-900 placeholder-neutral-300 focus:outline-none focus:border-black transition-colors"
                  :class="{ 'border-red-300 focus:border-red-400': formErrors.name }"
                />
                <p v-if="formErrors.name" class="text-red-500 text-[11px] mt-1">{{ formErrors.name }}</p>
              </div>

              <!-- Kategori -->
              <div>
                <label class="block text-[11px] text-neutral-500 tracking-widest uppercase mb-1.5">Kategori <span class="text-red-400">*</span></label>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    @click="form.category = 'food'"
                    :class="[
                      'flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium transition-all',
                      form.category === 'food'
                        ? 'border-black bg-black text-white'
                        : 'border-neutral-200 text-neutral-600 hover:border-neutral-400'
                    ]"
                  >🍽 Makanan</button>
                  <button
                    type="button"
                    @click="form.category = 'drink'"
                    :class="[
                      'flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium transition-all',
                      form.category === 'drink'
                        ? 'border-black bg-black text-white'
                        : 'border-neutral-200 text-neutral-600 hover:border-neutral-400'
                    ]"
                  >☕ Minuman</button>
                </div>
              </div>

              <!-- Harga -->
              <div>
                <label class="block text-[11px] text-neutral-500 tracking-widest uppercase mb-1.5">Harga (Rp) <span class="text-red-400">*</span></label>
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">Rp</span>
                  <input
                    v-model="form.priceRaw"
                    type="number"
                    min="0"
                    step="500"
                    placeholder="25000"
                    class="w-full border border-neutral-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-neutral-900 placeholder-neutral-300 focus:outline-none focus:border-black transition-colors"
                    :class="{ 'border-red-300': formErrors.price }"
                  />
                </div>
                <p v-if="form.priceRaw" class="text-neutral-400 text-[11px] mt-1">
                  = {{ formatRp(form.priceRaw) }}
                </p>
                <p v-if="formErrors.price" class="text-red-500 text-[11px] mt-1">{{ formErrors.price }}</p>
              </div>

              <!-- Deskripsi -->
              <div>
                <label class="block text-[11px] text-neutral-500 tracking-widest uppercase mb-1.5">Deskripsi <span class="text-neutral-300">(opsional)</span></label>
                <textarea
                  v-model="form.description"
                  maxlength="200"
                  rows="2"
                  placeholder="Deskripsi singkat menu..."
                  class="w-full border border-neutral-200 rounded-lg px-4 py-2.5 text-sm text-neutral-900 placeholder-neutral-300 focus:outline-none focus:border-black transition-colors resize-none"
                />
                <p class="text-neutral-300 text-[10px] mt-1 text-right">{{ form.description?.length ?? 0 }}/200</p>
              </div>

              <!-- Status Tersedia -->
              <div class="flex items-center justify-between p-4 bg-neutral-50 rounded-xl border border-neutral-100">
                <div>
                  <p class="text-sm font-medium text-neutral-800">Tampilkan di Kasir</p>
                  <p class="text-[11px] text-neutral-400 mt-0.5">Menu akan muncul di halaman kasir</p>
                </div>
                <button
                  type="button"
                  @click="form.isAvailable = !form.isAvailable"
                  :class="[
                    'relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none',
                    form.isAvailable ? 'bg-black' : 'bg-neutral-300'
                  ]"
                >
                  <span :class="[
                    'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200',
                    form.isAvailable ? 'translate-x-5' : 'translate-x-0'
                  ]" />
                </button>
              </div>

              <!-- Error message -->
              <p v-if="submitError" class="text-red-500 text-xs bg-red-50 border border-red-100 rounded-lg px-4 py-2.5">
                {{ submitError }}
              </p>

              <!-- Actions -->
              <div class="flex gap-2 pt-1">
                <button
                  type="button"
                  @click="closeModal"
                  class="flex-1 py-2.5 border border-neutral-200 rounded-xl text-sm text-neutral-600 hover:border-neutral-400 hover:text-black transition-all"
                >Batal</button>
                <button
                  type="submit"
                  :disabled="submitting"
                  class="flex-1 py-2.5 bg-black text-white rounded-xl text-sm font-medium hover:bg-neutral-800 active:bg-neutral-900 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <svg v-if="submitting" class="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  {{ submitting ? 'Menyimpan...' : isEditing ? 'Simpan Perubahan' : 'Tambah Menu' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ══ MODAL: KONFIRMASI HAPUS ════════════════════════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showDeleteModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="showDeleteModal = false" />

          <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div class="px-6 py-5 text-center">
              <div class="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="text-2xl">🗑</span>
              </div>

              <h3 class="font-semibold text-neutral-900 text-base mb-1">
                {{ deleteTarget ? `Hapus "${deleteTarget.name}"?` : `Hapus ${selectedIds.size} Menu?` }}
              </h3>
              <p class="text-sm text-neutral-500">
                {{ deleteTarget
                  ? 'Menu ini akan dihapus permanen dan tidak dapat dikembalikan.'
                  : `${selectedIds.size} menu yang dipilih akan dihapus permanen.`
                }}
              </p>
            </div>

            <div class="px-6 pb-5 flex gap-2">
              <button
                @click="showDeleteModal = false; deleteTarget = null"
                class="flex-1 py-2.5 border border-neutral-200 rounded-xl text-sm text-neutral-600 hover:border-neutral-400 transition-all"
              >Batal</button>
              <button
                @click="executeDelete"
                :disabled="submitting"
                class="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-all disabled:opacity-40 flex items-center justify-center gap-2"
              >
                <svg v-if="submitting" class="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                {{ submitting ? 'Menghapus...' : 'Ya, Hapus' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ══ TOAST NOTIFICATION ══════════════════════════════════ -->
    <Teleport to="body">
      <Transition name="toast">
        <div
          v-if="toast.show"
          :class="[
            'fixed bottom-6 right-6 z-[60] flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-lg text-sm font-medium',
            toast.type === 'success' ? 'bg-black text-white' : 'bg-red-500 text-white'
          ]"
        >
          <span>{{ toast.type === 'success' ? '✓' : '✕' }}</span>
          {{ toast.message }}
        </div>
      </Transition>
    </Teleport>

  </div>
</template>

<script setup lang="ts">
interface Menu {
  id:          number
  name:        string
  category:    string
  price:       string
  description: string | null
  isAvailable: boolean
  createdAt:   string
}

const { formatRp } = useFormatters()

// ── State ───────────────────────────────────────────────────
const menuList      = ref<Menu[]>([])
const loading       = ref(true)
const submitting    = ref(false)
const selectedIds   = ref<Set<number>>(new Set())
const filterCat     = ref('all')
const filterStatus  = ref('all')
const searchQ       = ref('')
const showModal     = ref(false)
const showDeleteModal = ref(false)
const deleteTarget  = ref<Menu | null>(null)
const isEditing     = ref(false)
const submitError   = ref('')

const form = reactive({
  id:          0,
  name:        '',
  category:    'drink' as 'food' | 'drink',
  priceRaw:    '' as string | number,
  description: '',
  isAvailable: true,
})

const formErrors = reactive({ name: '', price: '' })

const toast = reactive({ show: false, message: '', type: 'success' as 'success' | 'error' })

// ── Filter options ───────────────────────────────────────────
const filterCategories = [
  { label: 'Semua',    value: 'all'   },
  { label: 'Makanan',  value: 'food'  },
  { label: 'Minuman',  value: 'drink' },
]
const filterAvail = [
  { label: 'Semua',     value: 'all'      },
  { label: 'Aktif',     value: 'active'   },
  { label: 'Nonaktif',  value: 'inactive' },
]

// ── Computed ─────────────────────────────────────────────────
const filteredMenus = computed(() => {
  let list = menuList.value
  if (filterCat.value !== 'all')       list = list.filter(m => m.category === filterCat.value)
  if (filterStatus.value === 'active') list = list.filter(m => m.isAvailable)
  if (filterStatus.value === 'inactive') list = list.filter(m => !m.isAvailable)
  if (searchQ.value.trim()) {
    const q = searchQ.value.toLowerCase()
    list = list.filter(m => m.name.toLowerCase().includes(q))
  }
  return list
})

const isAllSelected   = computed(() => filteredMenus.value.length > 0 && filteredMenus.value.every(m => selectedIds.value.has(m.id)))
const isIndeterminate = computed(() => filteredMenus.value.some(m => selectedIds.value.has(m.id)) && !isAllSelected.value)

// ── Toast (harus dideklarasikan sebelum fetchMenus) ──────────
let toastTimer: ReturnType<typeof setTimeout>
const showToast = (message: string, type: 'success' | 'error' = 'success') => {
  clearTimeout(toastTimer)
  toast.message = message
  toast.type    = type
  toast.show    = true
  toastTimer    = setTimeout(() => { toast.show = false }, 3000)
}

// ── Fetch menus ──────────────────────────────────────────────
const fetchMenus = async () => {
  loading.value = true
  try {
    const data = await $fetch<Menu[]>('/api/admin/menus')
    menuList.value = data
  } catch {
    showToast('Gagal memuat menu.', 'error')
  } finally {
    loading.value = false
  }
}

await fetchMenus()

// ── Selection ────────────────────────────────────────────────
const toggleSelect = (id: number) => {
  const s = new Set(selectedIds.value)
  s.has(id) ? s.delete(id) : s.add(id)
  selectedIds.value = s
}

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedIds.value = new Set()
  } else {
    selectedIds.value = new Set(filteredMenus.value.map(m => m.id))
  }
}

// ── Modal open/close ─────────────────────────────────────────
const openCreate = () => {
  isEditing.value     = false
  submitError.value   = ''
  formErrors.name     = ''
  formErrors.price    = ''
  form.id          = 0
  form.name        = ''
  form.category    = 'drink'
  form.priceRaw    = ''
  form.description = ''
  form.isAvailable = true
  showModal.value     = true
}

const openEdit = (menu: Menu) => {
  isEditing.value     = true
  submitError.value   = ''
  formErrors.name     = ''
  formErrors.price    = ''
  form.id          = menu.id
  form.name        = menu.name
  form.category    = menu.category as 'food' | 'drink'
  form.priceRaw    = Number(menu.price)
  form.description = menu.description ?? ''
  form.isAvailable = menu.isAvailable
  showModal.value     = true
}

const closeModal = () => {
  showModal.value = false
  submitError.value = ''
}

// ── Validate form ────────────────────────────────────────────
const validateForm = (): boolean => {
  formErrors.name  = ''
  formErrors.price = ''
  let ok = true

  if (!form.name.trim()) {
    formErrors.name = 'Nama menu wajib diisi.'
    ok = false
  }
  if (!form.priceRaw || Number(form.priceRaw) <= 0) {
    formErrors.price = 'Harga harus lebih dari 0.'
    ok = false
  }
  return ok
}

// ── Submit create / edit ──────────────────────────────────────
const submitMenu = async () => {
  if (!validateForm()) return
  submitting.value  = true
  submitError.value = ''

  try {
    if (isEditing.value) {
      await $fetch(`/api/admin/menus/${form.id}`, {
        method: 'PUT',
        body: {
          name:        form.name.trim(),
          category:    form.category,
          price:       Number(form.priceRaw),
          description: form.description?.trim() || null,
          isAvailable: form.isAvailable,
        },
      })
      showToast(`Menu "${form.name}" berhasil diperbarui.`)
    } else {
      await $fetch('/api/admin/menus', {
        method: 'POST',
        body: {
          name:        form.name.trim(),
          category:    form.category,
          price:       Number(form.priceRaw),
          description: form.description?.trim() || null,
          isAvailable: form.isAvailable,
        },
      })
      showToast(`Menu "${form.name}" berhasil ditambahkan.`)
    }

    closeModal()
    await fetchMenus()
  } catch (e: any) {
    submitError.value = e?.data?.statusMessage || 'Terjadi kesalahan. Coba lagi.'
  } finally {
    submitting.value = false
  }
}

// ── Toggle availability inline ────────────────────────────────
const toggleAvailability = async (menu: Menu) => {
  try {
    await $fetch(`/api/admin/menus/${menu.id}`, {
      method: 'PUT',
      body: { isAvailable: !menu.isAvailable },
    })
    menu.isAvailable = !menu.isAvailable
    showToast(`Menu "${menu.name}" ${menu.isAvailable ? 'diaktifkan' : 'dinonaktifkan'}.`)
  } catch {
    showToast('Gagal mengubah status menu.', 'error')
  }
}

// ── Delete single ─────────────────────────────────────────────
const confirmDelete = (menu: Menu) => {
  deleteTarget.value  = menu
  showDeleteModal.value = true
}

// ── Delete bulk ───────────────────────────────────────────────
const confirmBulkDelete = () => {
  deleteTarget.value  = null
  showDeleteModal.value = true
}

const executeDelete = async () => {
  submitting.value = true
  try {
    if (deleteTarget.value) {
      // Single delete
      await $fetch(`/api/admin/menus/${deleteTarget.value.id}`, { method: 'DELETE' })
      showToast(`Menu "${deleteTarget.value.name}" berhasil dihapus.`)
    } else {
      // Bulk delete — kirim lewat body dengan dummy id=0 di URL
      const ids = Array.from(selectedIds.value)
      await $fetch(`/api/admin/menus/0`, {
        method: 'DELETE',
        body: { ids },
      })
      showToast(`${ids.length} menu berhasil dihapus.`)
      selectedIds.value = new Set()
    }

    showDeleteModal.value = false
    deleteTarget.value    = null
    await fetchMenus()
  } catch (e: any) {
    showToast(e?.data?.statusMessage || 'Gagal menghapus menu.', 'error')
  } finally {
    submitting.value = false
  }
}

// ── Reset filter ──────────────────────────────────────────────
const resetFilter = () => {
  filterCat.value    = 'all'
  filterStatus.value = 'all'
  searchQ.value      = ''
}

// ── Logout ────────────────────────────────────────────────────
const logout = async () => {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/login')
}
</script>

<style scoped>
/* Modal animation */
.modal-enter-active, .modal-leave-active { transition: all 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .relative, .modal-leave-to .relative { transform: scale(0.95) translateY(8px); }

/* Toast animation */
.toast-enter-active, .toast-leave-active { transition: all 0.3s cubic-bezier(0.34,1.56,0.64,1); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px) scale(0.95); }

/* List animation */
.list-enter-active, .list-leave-active { transition: all 0.2s ease; }
.list-enter-from { opacity: 0; transform: translateX(-8px); }
.list-leave-to { opacity: 0; transform: translateX(8px); }

/* Fade */
.fade-enter-active, .fade-leave-active { transition: all 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: scale(0.95); }
</style>
