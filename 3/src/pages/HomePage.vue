<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import draggable from 'vuedraggable'
import { Plus, Film, Info } from 'lucide-vue-next'
import { useMovieStore } from '@/composables/useMovieStore'
import type { MovieItem } from '@/types'
import MovieCard from '@/components/MovieCard.vue'
import MovieFormModal from '@/components/MovieFormModal.vue'
import FilterBar from '@/components/FilterBar.vue'
import SearchBar from '@/components/SearchBar.vue'
import DataManager from '@/components/DataManager.vue'
import EmptyState from '@/components/EmptyState.vue'

const store = useMovieStore()

const showModal = ref(false)
const editingMovie = ref<MovieItem | null>(null)
const listKey = ref(0)

const displayMovies = computed(() => store.filteredMovies)

const hasMovies = computed(() => store.movies.length > 0)
const hasFilteredResults = computed(() => displayMovies.value.length > 0)

const stats = computed(() => {
  const total = store.movies.length
  const completed = store.movies.filter(m => m.currentEpisode >= m.totalEpisodes).length
  const inProgress = store.movies.filter(m => m.currentEpisode > 0 && m.currentEpisode < m.totalEpisodes).length
  const totalRating = store.movies.reduce((sum, m) => sum + m.rating, 0)
  const avgRating = total > 0 ? (totalRating / total).toFixed(1) : '0.0'
  return { total, completed, inProgress, avgRating }
})

const handleAdd = () => {
  editingMovie.value = null
  showModal.value = true
}

const handleEdit = (movie: MovieItem) => {
  editingMovie.value = movie
  showModal.value = true
}

const handleDelete = (id: string) => {
  store.deleteMovie(id)
  listKey.value++
}

const handleDragEnd = () => {
  store.updateSortOrder(displayMovies.value)
}

const handleSaved = () => {
  listKey.value++
}

watch(() => store.filter.sortBy, (newVal) => {
  if (newVal !== 'custom') {
    listKey.value++
  }
})
</script>

<template>
  <div class="min-h-screen relative z-10">
    <header class="sticky top-0 z-30 backdrop-blur-xl bg-slate-900/70 border-b border-slate-700/50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/25">
              <Film class="w-5 h-5 text-white" />
            </div>
            <div>
              <h1
                class="text-xl font-bold text-white"
                style="font-family: var(--font-display)"
              >
                影视追剧管理
              </h1>
              <p class="text-xs text-slate-400">记录你的每一次观影体验</p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <SearchBar />
            <DataManager />
            <button
              type="button"
              class="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-medium rounded-xl hover:from-amber-400 hover:to-amber-500 transition-all duration-200 shadow-lg hover:shadow-amber-500/25 hover:-translate-y-0.5"
              @click="handleAdd"
            >
              <Plus class="w-4 h-4" />
              新增
            </button>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div v-if="hasMovies" class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div class="p-4 bg-slate-800/40 backdrop-blur-sm rounded-xl border border-slate-700/50">
          <p class="text-xs text-slate-400 mb-1">全部条目</p>
          <p class="text-2xl font-bold text-white" style="font-family: var(--font-display)">
            {{ stats.total }}
          </p>
        </div>
        <div class="p-4 bg-slate-800/40 backdrop-blur-sm rounded-xl border border-slate-700/50">
          <p class="text-xs text-slate-400 mb-1">已完成</p>
          <p class="text-2xl font-bold text-emerald-400" style="font-family: var(--font-display)">
            {{ stats.completed }}
          </p>
        </div>
        <div class="p-4 bg-slate-800/40 backdrop-blur-sm rounded-xl border border-slate-700/50">
          <p class="text-xs text-slate-400 mb-1">在看</p>
          <p class="text-2xl font-bold text-amber-400" style="font-family: var(--font-display)">
            {{ stats.inProgress }}
          </p>
        </div>
        <div class="p-4 bg-slate-800/40 backdrop-blur-sm rounded-xl border border-slate-700/50">
          <p class="text-xs text-slate-400 mb-1">平均评分</p>
          <p class="text-2xl font-bold text-rose-400" style="font-family: var(--font-display)">
            {{ stats.avgRating }}
          </p>
        </div>
      </div>

      <div v-if="hasMovies" class="mb-6">
        <FilterBar />
      </div>

      <div v-if="hasMovies && !hasFilteredResults" class="py-16 text-center">
        <div class="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-xl text-slate-400 text-sm">
          <Info class="w-4 h-4" />
          没有找到符合条件的条目，请调整筛选条件
        </div>
      </div>

      <EmptyState v-if="!hasMovies" @add="handleAdd" />

      <draggable
        v-else-if="hasFilteredResults && store.filter.sortBy === 'custom'"
        v-model="displayMovies"
        :key="listKey"
        item-key="id"
        handle=".drag-handle"
        ghost-class="sortable-ghost"
        drag-class="sortable-drag"
        animation="200"
        @end="handleDragEnd"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        <template #item="{ element, index }">
          <MovieCard
            :movie="element"
            :index="index"
            @edit="handleEdit"
            @delete="handleDelete"
          />
        </template>
      </draggable>

      <div
        v-else-if="hasFilteredResults"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        <MovieCard
          v-for="(movie, index) in displayMovies"
          :key="movie.id"
          :movie="movie"
          :index="index"
          @edit="handleEdit"
          @delete="handleDelete"
        />
      </div>
    </main>

    <footer class="mt-16 py-6 border-t border-slate-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p class="text-xs text-slate-500">
          数据本地存储 · 支持导入导出 · 拖拽排序
        </p>
      </div>
    </footer>

    <MovieFormModal
      :show="showModal"
      :editing-movie="editingMovie"
      @close="showModal = false"
      @saved="handleSaved"
    />
  </div>
</template>
