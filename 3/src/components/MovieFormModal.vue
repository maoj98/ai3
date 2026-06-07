<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { X, Save, Image as ImageIcon } from 'lucide-vue-next'
import type { MovieItem, Category } from '@/types'
import { CATEGORIES } from '@/types'
import { useMovieStore } from '@/composables/useMovieStore'
import StarRating from './StarRating.vue'
import ProgressBar from './ProgressBar.vue'

const props = defineProps<{
  show: boolean
  editingMovie?: MovieItem | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved'): void
}>()

const store = useMovieStore()

const isEditing = computed(() => !!props.editingMovie)

const form = ref({
  title: '',
  category: '电影' as Category,
  coverImage: '',
  totalEpisodes: 1,
  currentEpisode: 0,
  rating: 0,
  notes: '',
})

const errors = ref<Record<string, string>>({})

watch(() => props.show, (newVal) => {
  if (newVal) {
    if (props.editingMovie) {
      form.value = {
        title: props.editingMovie.title,
        category: props.editingMovie.category,
        coverImage: props.editingMovie.coverImage,
        totalEpisodes: props.editingMovie.totalEpisodes,
        currentEpisode: props.editingMovie.currentEpisode,
        rating: props.editingMovie.rating,
        notes: props.editingMovie.notes,
      }
    } else {
      resetForm()
    }
    errors.value = {}
  }
})

const resetForm = () => {
  form.value = {
    title: '',
    category: '电影',
    coverImage: '',
    totalEpisodes: 1,
    currentEpisode: 0,
    rating: 0,
    notes: '',
  }
}

const validate = (): boolean => {
  errors.value = {}
  if (!form.value.title.trim()) {
    errors.value.title = '请输入标题'
  }
  if (form.value.totalEpisodes < 1) {
    errors.value.totalEpisodes = '总集数必须大于0'
  }
  if (form.value.currentEpisode > form.value.totalEpisodes) {
    errors.value.currentEpisode = '当前进度不能超过总集数'
  }
  return Object.keys(errors.value).length === 0
}

const handleSubmit = () => {
  if (!validate()) return

  if (isEditing.value && props.editingMovie) {
    store.updateMovie(props.editingMovie.id, {
      ...form.value,
    })
  } else {
    store.addMovie({
      ...form.value,
    })
  }

  emit('saved')
  emit('close')
}

const handleBackdropClick = (e: MouseEvent) => {
  if (e.target === e.currentTarget) {
    emit('close')
  }
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.show) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
        @click="handleBackdropClick"
      >
        <div class="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl animate-scale-in">
          <div class="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-slate-800/95 backdrop-blur-sm border-b border-slate-700">
            <h2
              class="text-xl font-semibold text-white"
              style="font-family: var(--font-display)"
            >
              {{ isEditing ? '编辑影视条目' : '新增影视条目' }}
            </h2>
            <button
              type="button"
              class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              @click="emit('close')"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <form class="p-6 space-y-5" @submit.prevent="handleSubmit">
            <div>
              <label class="block text-sm font-medium text-slate-300 mb-2">
                标题 <span class="text-red-400">*</span>
              </label>
              <input
                v-model="form.title"
                type="text"
                class="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all"
                :class="{ 'border-red-500 focus:border-red-500': errors.title }"
                placeholder="输入影视名称"
              />
              <p v-if="errors.title" class="mt-1 text-xs text-red-400">
                {{ errors.title }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-300 mb-2">
                分类
              </label>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="cat in CATEGORIES"
                  :key="cat"
                  type="button"
                  class="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                  :class="[
                    form.category === cat
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/25'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 border border-slate-600'
                  ]"
                  @click="form.category = cat"
                >
                  {{ cat }}
                </button>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-300 mb-2">
                封面图片 URL
              </label>
              <div class="relative">
                <input
                  v-model="form.coverImage"
                  type="url"
                  class="w-full px-4 py-2.5 pl-10 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all"
                  placeholder="https://example.com/cover.jpg"
                />
                <ImageIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-300 mb-2">
                  总集数 <span class="text-red-400">*</span>
                </label>
                <input
                  v-model.number="form.totalEpisodes"
                  type="number"
                  min="1"
                  class="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all"
                  :class="{ 'border-red-500 focus:border-red-500': errors.totalEpisodes }"
                />
                <p v-if="errors.totalEpisodes" class="mt-1 text-xs text-red-400">
                  {{ errors.totalEpisodes }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-300 mb-2">
                  当前集数
                </label>
                <input
                  v-model.number="form.currentEpisode"
                  type="number"
                  min="0"
                  :max="form.totalEpisodes"
                  class="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all"
                  :class="{ 'border-red-500 focus:border-red-500': errors.currentEpisode }"
                />
                <p v-if="errors.currentEpisode" class="mt-1 text-xs text-red-400">
                  {{ errors.currentEpisode }}
                </p>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-300 mb-2">
                观看进度
              </label>
              <ProgressBar
                :current="form.currentEpisode"
                :total="form.totalEpisodes"
                :editable="true"
                show-label
                @update:current="form.currentEpisode = $event"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-300 mb-2">
                评分
              </label>
              <StarRating
                v-model="form.rating"
                size="lg"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-300 mb-2">
                备注
              </label>
              <textarea
                v-model="form.notes"
                rows="3"
                class="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all resize-none"
                placeholder="添加观影备注、感想..."
              />
            </div>

            <div class="flex justify-end gap-3 pt-4 border-t border-slate-700">
              <button
                type="button"
                class="px-5 py-2.5 text-slate-300 bg-slate-700/50 hover:bg-slate-700 rounded-xl font-medium transition-colors"
                @click="emit('close')"
              >
                取消
              </button>
              <button
                type="submit"
                class="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl font-medium hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg hover:shadow-amber-500/25 flex items-center gap-2"
              >
                <Save class="w-4 h-4" />
                {{ isEditing ? '保存修改' : '添加条目' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from > div,
.modal-leave-to > div {
  transform: scale(0.9) translateY(20px);
}
</style>
