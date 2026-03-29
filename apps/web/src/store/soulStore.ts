import { create } from 'zustand'
import type { Soul } from '@echosoul/shared-types'
import api from '../services/api'

interface SoulState {
  souls: Soul[]
  activeSoul: Soul | null
  isLoading: boolean
  fetchSouls: () => Promise<void>
  fetchSoul: (id: string) => Promise<void>
  createSoul: (data: Partial<Soul>) => Promise<Soul>
  setActiveSoul: (soul: Soul | null) => void
}

export const useSoulStore = create<SoulState>((set) => ({
  souls: [],
  activeSoul: null,
  isLoading: false,

  fetchSouls: async () => {
    set({ isLoading: true })
    try {
      const { data } = await api.get('/souls')
      set({ souls: data.souls })
    } finally {
      set({ isLoading: false })
    }
  },

  fetchSoul: async (id) => {
    const { data } = await api.get(`/souls/${id}`)
    set({ activeSoul: data.soul })
  },

  createSoul: async (soulData) => {
    const { data } = await api.post('/souls', soulData)
    set((state) => ({ souls: [data.soul, ...state.souls] }))
    return data.soul
  },

  setActiveSoul: (soul) => set({ activeSoul: soul }),
}))
