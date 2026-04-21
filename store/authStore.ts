import { create } from 'zustand'

interface User {
  uid: string
  phone: string
  name: string
  address: string
}

interface AuthStore {
  user: User | null
  isLoggedIn: boolean
  isLoading: boolean
  setUser: (user: User) => void
  setLoading: (val: boolean) => void
  logout: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isLoggedIn: false,
  isLoading: false,
  setUser: (user) => set({ user, isLoggedIn: true }),
  setLoading: (val) => set({ isLoading: val }),
  logout: () => set({ user: null, isLoggedIn: false }),
}))