import { ref, watch } from 'vue'
import type { MovieItem } from '@/types'
import { STORAGE_KEYS } from '@/types'

export function useLocalStorage() {
  const loadData = (): MovieItem[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.DATA)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  const saveData = (data: MovieItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(data))
    } catch (error) {
      console.error('Failed to save data to localStorage:', error)
    }
  }

  const watchAndPersist = (data: ReturnType<typeof ref<MovieItem[]>>) => {
    watch(
      data,
      (newValue) => {
        saveData(newValue)
      },
      { deep: true }
    )
  }

  return {
    loadData,
    saveData,
    watchAndPersist,
  }
}
