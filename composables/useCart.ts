export interface CartItem {
  menuId:    number
  menuName:  string
  quantity:  number
  unitPrice: number
}

export const useCart = () => {
  const items = useState<CartItem[]>('cart-items', () => [])

  /** Tambah item atau increment qty */
  const addItem = (menu: { id: number; name: string; price: string | number }) => {
    const existing = items.value.find((i) => i.menuId === menu.id)
    if (existing) {
      existing.quantity++
    } else {
      items.value.push({
        menuId:    menu.id,
        menuName:  menu.name,
        quantity:  1,
        unitPrice: Number(menu.price),
      })
    }
  }

  /** Kurangi qty, hapus jika qty = 0 */
  const removeItem = (menuId: number) => {
    const idx = items.value.findIndex((i) => i.menuId === menuId)
    if (idx === -1) return
    if (items.value[idx].quantity > 1) {
      items.value[idx].quantity--
    } else {
      items.value.splice(idx, 1)
    }
  }

  /** Hapus item sepenuhnya dari cart */
  const deleteItem = (menuId: number) => {
    items.value = items.value.filter((i) => i.menuId !== menuId)
  }

  /** Kosongkan seluruh cart */
  const clearCart = () => {
    items.value = []
  }

  /** Total harga */
  const total = computed(() =>
    items.value.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0),
  )

  /** Total jumlah item */
  const itemCount = computed(() =>
    items.value.reduce((sum, i) => sum + i.quantity, 0),
  )

  /** Cek qty item tertentu di cart */
  const getQty = (menuId: number): number =>
    items.value.find((i) => i.menuId === menuId)?.quantity ?? 0

  return { items, addItem, removeItem, deleteItem, clearCart, total, itemCount, getQty }
}
