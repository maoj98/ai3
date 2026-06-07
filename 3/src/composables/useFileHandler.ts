import type { MovieItem } from '@/types'

export function useFileHandler() {
  const exportData = (data: MovieItem[]) => {
    const jsonStr = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `movie-tracker-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const importData = (file: File): Promise<MovieItem[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string
          const data = JSON.parse(content)
          if (Array.isArray(data)) {
            const validated = data.map((item) => ({
              id: item.id || `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              title: item.title || '未命名',
              category: item.category || '电影',
              coverImage: item.coverImage || '',
              totalEpisodes: Math.max(1, item.totalEpisodes || 1),
              currentEpisode: Math.max(0, Math.min(item.currentEpisode || 0, item.totalEpisodes || 1)),
              rating: Math.max(0, Math.min(5, item.rating || 0)),
              notes: item.notes || '',
              sortOrder: item.sortOrder || 0,
              createdAt: item.createdAt || new Date().toISOString(),
              updatedAt: item.updatedAt || new Date().toISOString(),
            }))
            resolve(validated)
          } else {
            reject(new Error('Invalid data format'))
          }
        } catch {
          reject(new Error('Failed to parse file'))
        }
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsText(file)
    })
  }

  return {
    exportData,
    importData,
  }
}
