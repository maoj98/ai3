<script setup lang="ts">
import { ref, watch } from 'vue'
import { Search, X } from 'lucide-vue-next'
import { useMovieStore } from '@/composables/useMovieStore'

const store = useMovieStore()
const searchInput = ref('')

watch(() => store.filter.searchKeyword, (newVal) => {
  if (newVal !== searchInput.value) {
    searchInput.value = newVal
  }
})

const handleSearch = () => {
  store.setSearchKeyword(searchInput.value.trim())
}

const handleInput = () => {
  store.setSearchKeyword(searchInput.value.trim())
}

const clearSearch = () => {
  searchInput.value = ''
  store.setSearchKeyword('')
}
</script>

<template>
  <div class="relative w-full max-w-md">
    <div class="relative">
      <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
      <input
        v-model="searchInput"
        type="text"
        class="w-full pl-10 pr-10 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all"
        placeholder="搜索影视名称或备注..."
        @input="handleInput"
        @keyup.enter="handleSearch"
      />
      <button
        v-if="searchInput"
        type="button"
        class="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 transition-colors"
        @click="clearSearch"
      >
        <X class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
