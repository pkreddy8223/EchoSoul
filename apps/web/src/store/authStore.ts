import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@echosoul/shared-types'
import api from '../services/api'

interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  setAccessToken: (token: string) => void
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, fullName: string) => Promise<void>
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      setAccessToken: (token) => set({ accessToken: token }),

      login: async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password })
        set({ user: data.user, accessToken: data.accessToken, isAuthenticated: true })
      },

      register: async (email, password, fullName) => {
        const { data } = await api.post('/auth/register', { email, password, fullName })
        set({ user: data.user, accessToken: data.accessToken, isAuthenticated: true })
      },

      logout: async () => {
        try {
          await api.post('/auth/logout')
        } catch {}
        set({ user: null, accessToken: null, isAuthenticated: false })
      },
    }),
    {
      name: 'echosoul-auth',
      partialize: (state) => ({ user: state.user, accessToken: state.accessToken, isAuthenticated: state.isAuthenticated }),
    },
  ),
)
