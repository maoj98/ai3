import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MovieItem, Category, FilterState } from '@/types'
import { useLocalStorage } from './useLocalStorage'

const { loadData, watchAndPersist } = useLocalStorage()

const getSampleData = (): MovieItem[] => {
  const now = new Date()
  return [
    {
      id: 'sample-1',
      title: '盗梦空间',
      category: '电影',
      coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cinematic%20movie%20poster%20inception%20sci-fi%20thriller&image_size=portrait_4_3',
      totalEpisodes: 1,
      currentEpisode: 1,
      rating: 5,
      notes: '诺兰经典之作，多层梦境叙事令人叹为观止。莱昂纳多的表演精彩绝伦。',
      sortOrder: 0,
      createdAt: new Date(now.getTime() - 86400000 * 30).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
    },
    {
      id: 'sample-2',
      title: '怪奇物语 第四季',
      category: '剧集',
      coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=stranger%20things%20season%204%20poster%2080s%20horror%20aesthetic&image_size=portrait_4_3',
      totalEpisodes: 9,
      currentEpisode: 6,
      rating: 4.5,
      notes: '80年代怀旧风格，科幻恐怖完美融合。Vecna太吓人了！',
      sortOrder: 1,
      createdAt: new Date(now.getTime() - 86400000 * 20).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
    },
    {
      id: 'sample-3',
      title: '进击的巨人 最终季',
      category: '动漫',
      coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=attack%20on%20titan%20final%20season%20anime%20poster%20dark%20epic&image_size=portrait_4_3',
      totalEpisodes: 16,
      currentEpisode: 12,
      rating: 5,
      notes: '史诗级动漫，剧情反转不断。音乐和画面都是顶级水准。',
      sortOrder: 2,
      createdAt: new Date(now.getTime() - 86400000 * 15).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
    },
    {
      id: 'sample-4',
      title: '地球脉动 第二季',
      category: '纪录片',
      coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=planet%20earth%202%20documentary%20nature%20wildlife%20photography&image_size=portrait_4_3',
      totalEpisodes: 6,
      currentEpisode: 3,
      rating: 5,
      notes: 'BBC神级纪录片，画面美到窒息。每一帧都是壁纸级。',
      sortOrder: 3,
      createdAt: new Date(now.getTime() - 86400000 * 10).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
    },
    {
      id: 'sample-5',
      title: '星际穿越',
      category: '电影',
      coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=interstellar%20movie%20poster%20space%20sci-fi%20epic&image_size=portrait_4_3',
      totalEpisodes: 1,
      currentEpisode: 0,
      rating: 0,
      notes: '待看清单，听说很硬核的科幻片。',
      sortOrder: 4,
      createdAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
    },
    {
      id: 'sample-6',
      title: '权力的游戏 第八季',
      category: '剧集',
      coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=game%20of%20thrones%20season%208%20fantasy%20drama%20poster&image_size=portrait_4_3',
      totalEpisodes: 6,
      currentEpisode: 6,
      rating: 3.5,
      notes: '结局有点遗憾，但整体系列还是经典。龙妈最后...唉。',
      sortOrder: 5,
      createdAt: new Date(now.getTime() - 86400000 * 25).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 10).toISOString(),
    },
  ]
}

export const useMovieStore = defineStore('movie', () => {
  const initialData = loadData()
  const movies = ref<MovieItem[]>(initialData.length > 0 ? initialData : getSampleData())
  const filter = ref<FilterState>({
    categories: [],
    searchKeyword: '',
    sortBy: 'custom',
  })

  watchAndPersist(movies)

  const generateId = () => `movie-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  const addMovie = (movie: Omit<MovieItem, 'id' | 'sortOrder' | 'createdAt' | 'updatedAt'>) => {
    const newMovie: MovieItem = {
      ...movie,
      id: generateId(),
      sortOrder: movies.value.length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    movies.value.push(newMovie)
    return newMovie
  }

  const updateMovie = (id: string, updates: Partial<MovieItem>) => {
    const index = movies.value.findIndex((m) => m.id === id)
    if (index !== -1) {
      movies.value[index] = {
        ...movies.value[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }
    }
  }

  const deleteMovie = (id: string) => {
    const index = movies.value.findIndex((m) => m.id === id)
    if (index !== -1) {
      movies.value.splice(index, 1)
      movies.value.forEach((m, i) => {
        m.sortOrder = i
      })
    }
  }

  const updateProgress = (id: string, currentEpisode: number) => {
    const movie = movies.value.find((m) => m.id === id)
    if (movie) {
      movie.currentEpisode = Math.min(Math.max(0, currentEpisode), movie.totalEpisodes)
      movie.updatedAt = new Date().toISOString()
    }
  }

  const updateRating = (id: string, rating: number) => {
    const movie = movies.value.find((m) => m.id === id)
    if (movie) {
      movie.rating = Math.min(Math.max(0, rating), 5)
      movie.updatedAt = new Date().toISOString()
    }
  }

  const updateSortOrder = (newOrder: MovieItem[]) => {
    newOrder.forEach((movie, index) => {
      const existing = movies.value.find((m) => m.id === movie.id)
      if (existing) {
        existing.sortOrder = index
      }
    })
  }

  const importData = (data: MovieItem[], merge: boolean = false) => {
    if (merge) {
      const existingIds = new Set(movies.value.map((m) => m.id))
      const newItems = data.filter((m) => !existingIds.has(m.id))
      const maxSort = Math.max(...movies.value.map((m) => m.sortOrder), -1)
      newItems.forEach((m, i) => {
        m.sortOrder = maxSort + 1 + i
      })
      movies.value = [...movies.value, ...newItems]
    } else {
      movies.value = data.map((m, i) => ({ ...m, sortOrder: i }))
    }
  }

  const setFilterCategories = (categories: Category[]) => {
    filter.value.categories = categories
  }

  const setSearchKeyword = (keyword: string) => {
    filter.value.searchKeyword = keyword
  }

  const setSortBy = (sortBy: FilterState['sortBy']) => {
    filter.value.sortBy = sortBy
  }

  const toggleCategory = (category: Category) => {
    const index = filter.value.categories.indexOf(category)
    if (index === -1) {
      filter.value.categories.push(category)
    } else {
      filter.value.categories.splice(index, 1)
    }
  }

  const filteredMovies = computed(() => {
    let result = [...movies.value]

    if (filter.value.categories.length > 0) {
      result = result.filter((m) => filter.value.categories.includes(m.category))
    }

    if (filter.value.searchKeyword.trim()) {
      const keyword = filter.value.searchKeyword.toLowerCase().trim()
      result = result.filter(
        (m) =>
          m.title.toLowerCase().includes(keyword) ||
          m.notes.toLowerCase().includes(keyword)
      )
    }

    switch (filter.value.sortBy) {
      case 'custom':
        result.sort((a, b) => a.sortOrder - b.sortOrder)
        break
      case 'rating':
        result.sort((a, b) => b.rating - a.rating)
        break
      case 'progress':
        result.sort((a, b) => {
          const progressA = a.totalEpisodes > 0 ? a.currentEpisode / a.totalEpisodes : 0
          const progressB = b.totalEpisodes > 0 ? b.currentEpisode / b.totalEpisodes : 0
          return progressB - progressA
        })
        break
      case 'date':
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
    }

    return result
  })

  return {
    movies,
    filter,
    filteredMovies,
    addMovie,
    updateMovie,
    deleteMovie,
    updateProgress,
    updateRating,
    updateSortOrder,
    importData,
    setFilterCategories,
    setSearchKeyword,
    setSortBy,
    toggleCategory,
  }
})
