import { create } from 'zustand'

interface CartItem {
  itemId: string
  name: string
  price: number
  qty: number
}

interface CartStore {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (itemId: string) => void
  updateQty: (itemId: string, qty: number) => void
  clearCart: () => void
  total: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],

  addItem: (item) => {
    const existing = get().items.find(i => i.itemId === item.itemId)
    if (existing) {
      // If item already in cart, increase qty instead of duplicating
      set((state) => ({
        items: state.items.map(i =>
          i.itemId === item.itemId ? { ...i, qty: i.qty + 1 } : i
        )
      }))
    } else {
      set((state) => ({ items: [...state.items, item] }))
    }
  },

  removeItem: (itemId) =>
    set((state) => ({
      items: state.items.filter(i => i.itemId !== itemId)
    })),

  updateQty: (itemId, qty) =>
    set((state) => ({
      items: state.items.map(i =>
        i.itemId === itemId ? { ...i, qty } : i
      )
    })),

  clearCart: () => set({ items: [] }),

  total: () =>
    get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
}))