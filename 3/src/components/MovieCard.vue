<script setup lang="ts">
import { computed, ref } from 'vue'
import { Edit2, Trash2, GripVertical, Play, Check, ChevronUp, ChevronDown } from 'lucide-vue-next'
import type { MovieItem } from '@/types'
import { useMovieStore } from '@/composables/useMovieStore'
import StarRating from './StarRating.vue'
import ProgressBar from './ProgressBar.vue'
import { isCompleted, calculateProgress, formatDate } from '@/utils/helpers'

const props = defineProps<{
  movie: MovieItem
  index: number
}>()

const emit = defineEmits<{
  (e: 'edit', movie: MovieItem): void
  (e: 'delete', id: string): void
}>()

const store = useMovieStore()
const showActions = ref(false)

const completed = computed(() => isCompleted(props.movie.currentEpisode, props.movie.totalEpisodes))
const progress = computed(() => calculateProgress(props.movie.currentEpisode, props.movie.totalEpisodes))

const staggerClass = computed(() => {
  const staggerIndex = (props.index % 8) + 1
  return `stagger-${staggerIndex}`
})

const categoryColor = computed(() => {
  const colors: Record<string, string> = {
    '电影': 'from-rose-500/20 to-rose-600/20 text-rose-300 border-rose-500/30',
    '剧集': 'from-blue-500/20 to-blue-600/20 text-blue-300 border-blue-500/30',
    '动漫': 'from-purple-500/20 to-purple-600/20 text-purple-300 border-purple-500/30',
    '纪录片': 'from-emerald-500/20 to-emerald-600/20 text-emerald-300 border-emerald-500/30',
  }
  return colors[props.movie.category] || colors['电影']
})

const handleRatingUpdate = (rating: number) => {
  store.updateRating(props.movie.id, rating)
}

const handleProgressUpdate = (current: number) => {
  store.updateProgress(props.movie.id, current)
}

const incrementProgress = () => {
  if (props.movie.currentEpisode < props.movie.totalEpisodes) {
    store.updateProgress(props.movie.id, props.movie.currentEpisode + 1)
  }
}

const decrementProgress = () => {
  if (props.movie.currentEpisode > 0) {
    store.updateProgress(props.movie.id, props.movie.currentEpisode - 1)
  }
}

const confirmDelete = () => {
  if (confirm(`确定要删除「${props.movie.title}」吗？`)) {
    emit('delete', props.movie.id)
  }
}
</script>

<template>
  <div
    class="movie-card group relative bg-slate-800/60 backdrop-blur-sm rounded-2xl overflow-hidden border border-slate-700/50 transition-all duration-300 hover:border-amber-500/50 hover:shadow-2xl hover:-translate-y-1 opacity-0 animate-fade-in-up cursor-grab active:cursor-grabbing"
    :class="staggerClass"
  >
    <div class="relative aspect-[3/4] overflow-hidden">
      <div
        v-if="movie.coverImage"
        class="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
        :style="{ backgroundImage: `url(${movie.coverImage})` }"
      />
      <div
        v-else
        class="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center"
      >
        <Play class="w-16 h-16 text-slate-600" />
      </div>

      <div class="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

      <div class="absolute top-3 left-3 flex items-center gap-2">
        <span
          class="px-2.5 py-1 text-xs font-medium rounded-lg border backdrop-blur-sm bg-gradient-to-r"
          :class="categoryColor"
        >
          {{ movie.category }}
        </span>
        <div
          v-if="completed"
          class="px-2.5 py-1 text-xs font-medium rounded-lg bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-sm flex items-center gap-1"
        >
          <Check class="w-3 h-3" />
          已完成
        </div>
      </div>

      <div class="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1">
        <button
          type="button"
          class="p-1.5 rounded-lg bg-slate-900/80 backdrop-blur-sm text-slate-300 hover:text-white hover:bg-slate-800 transition-colors drag-handle"
          title="拖拽排序"
        >
          <GripVertical class="w-4 h-4" />
        </button>
        <button
          type="button"
          class="p-1.5 rounded-lg bg-slate-900/80 backdrop-blur-sm text-slate-300 hover:text-amber-400 hover:bg-slate-800 transition-colors"
          title="编辑"
          @click.stop="emit('edit', movie)"
        >
          <Edit2 class="w-4 h-4" />
        </button>
        <button
          type="button"
          class="p-1.5 rounded-lg bg-slate-900/80 backdrop-blur-sm text-slate-300 hover:text-red-400 hover:bg-slate-800 transition-colors"
          title="删除"
          @click.stop="confirmDelete"
        >
          <Trash2 class="w-4 h-4" />
        </button>
      </div>

      <div class="absolute bottom-0 left-0 right-0 p-4">
        <h3
          class="text-lg font-semibold text-white mb-2 line-clamp-2 leading-tight"
          style="font-family: var(--font-display)"
        >
          {{ movie.title }}
        </h3>

        <div class="mb-3">
          <StarRating
            :model-value="movie.rating"
            size="sm"
            @update:model-value="handleRatingUpdate"
          />
        </div>

        <div class="space-y-2">
          <ProgressBar
            :current="movie.currentEpisode"
            :total="movie.totalEpisodes"
            :editable="true"
            @update:current="handleProgressUpdate"
          />

          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400">
              {{ movie.currentEpisode }} / {{ movie.totalEpisodes }} 集
            </span>
            <div class="flex items-center gap-1">
              <button
                type="button"
                class="p-1 rounded bg-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-600/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                :disabled="movie.currentEpisode <= 0"
                @click.stop="decrementProgress"
              >
                <ChevronDown class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                class="p-1 rounded bg-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-600/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                :disabled="movie.currentEpisode >= movie.totalEpisodes"
                @click.stop="incrementProgress"
              >
                <ChevronUp class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="movie.notes"
      class="px-4 py-3 border-t border-slate-700/50"
    >
      <p class="text-xs text-slate-400 line-clamp-2">
        {{ movie.notes }}
      </p>
      <p class="text-[10px] text-slate-500 mt-2">
        更新于 {{ formatDate(movie.updatedAt) }}
      </p>
    </div>

    <div
      v-if="completed"
      class="absolute inset-0 bg-emerald-500/5 pointer-events-none"
    />
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.movie-card.sortable-ghost {
  opacity: 0.4;
}

.movie-card.sortable-drag {
  opacity: 0.9;
  transform: scale(1.02);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}
</style>
