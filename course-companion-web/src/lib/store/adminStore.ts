import { create } from 'zustand'

interface AdminStore {
  adminToken: string | null
  setAdminToken: (token: string) => void
  clearAdmin: () => void
  initFromStorage: () => void
}

export const useAdminStore = create<AdminStore>((set) => ({
  adminToken: null,

  setAdminToken: (token) => {
    localStorage.setItem('admin_token', token)
    set({ adminToken: token })
  },

  clearAdmin: () => {
    localStorage.removeItem('admin_token')
    set({ adminToken: null })
  },

  initFromStorage: () => {
    const token = localStorage.getItem('admin_token')
    set({ adminToken: token })
  },
}))
