export type Category = '电影' | '剧集' | '动漫' | '纪录片'

export interface MovieItem {
  id: string
  title: string
  category: Category
  coverImage: string
  totalEpisodes: number
  currentEpisode: number
  rating: number
  notes: string
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface FilterState {
  categories: Category[]
  searchKeyword: string
  sortBy: 'custom' | 'rating' | 'progress' | 'date'
}

export const CATEGORIES: Category[] = ['电影', '剧集', '动漫', '纪录片']

export const STORAGE_KEYS = {
  DATA: 'movie-tracker-data',
  SETTINGS: 'movie-tracker-settings',
} as const
