<script setup lang="ts">
import { computed } from 'vue'
import { Filter, ArrowUpDown, X } from 'lucide-vue-next'
import { CATEGORIES, type Category, type FilterState } from '@/types'
import { useMovieStore } from '@/composables/useMovieStore'

const store = useMovieStore()

const sortOptions = [
  { value: 'custom', label: '自定义排序' },
  { value: 'rating', label: '评分最高' },
  { value: 'progress', label: '进度最快' },
  { value: 'date', label: '最新添加' },
] as const

const selectedCategories = computed(() => store.filter.categories)
const currentSortBy = computed(() => store.filter.sortBy)

const hasActiveFilters = computed(() => selectedCategories.value.length > 0)

const toggleCategory = (category: Category) => {
  store.toggleCategory(category)
}

const clearFilters = () => {
  store.setFilterCategories([])
}

const isSelected = (category: Category) => selectedCategories.value.includes(category)

const handleSortChange = (e: Event) => {
  const target = e.target as HTMLSelectElement
  store.setSortBy(target.value as FilterState['sortBy'])
}
</script>

<template>
  <div class="w-full space-y-4">
    <div class="flex flex-wrap items-center gap-4">
      <div class="flex items-center gap-2">
        <Filter class="w-4 h-4 text-slate-400" />
        <span class="text-sm font-medium text-slate-300">分类筛选:</span>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="cat in CATEGORIES"
          :key="cat"
          type="button"
          class="px-3 py-1.5 text-sm rounded-lg transition-all duration-200 border"
          :class="[
            isSelected(cat)
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-500 shadow-md shadow-amber-500/20'
              : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-slate-200'
          ]"
          @click="toggleCategory(cat)"
        >
          {{ cat }}
        </button>
      </div>

      <button
        v-if="hasActiveFilters"
        type="button"
        class="flex items-center gap-1 px-3 py-1.5 text-sm text-slate-400 hover:text-slate-200 transition-colors"
        @click="clearFilters"
      >
        <X class="w-3.5 h-3.5" />
        清除筛选
      </button>

      <div class="flex items-center gap-2 ml-auto">
        <ArrowUpDown class="w-4 h-4 text-slate-400" />
        <span class="text-sm font-medium text-slate-300">排序:</span>
        <select
          :value="currentSortBy"
          class="px-3 py-1.5 text-sm bg-slate-800/50 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-amber-500 transition-colors cursor-pointer"
          @change="handleSortChange"
        >
          <option
            v-for="opt in sortOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
      </div>
    </div>

    <div v-if="hasActiveFilters || store.filter.searchKeyword" class="text-xs text-slate-500">
      当前筛选:
      <span v-if="hasActiveFilters">
        分类 = [{{ selectedCategories.join(', ') }}]
      </span>
      <span v-if="store.filter.searchKeyword">
        <span v-if="hasActiveFilters"> + </span>
        关键词 = "{{ store.filter.searchKeyword }}"
      </span>
    </div>
  </div>
</template>
