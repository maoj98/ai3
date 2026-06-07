<script setup lang="ts">
import { Film, Plus } from 'lucide-vue-next'

defineProps<{
  title?: string
  description?: string
}>()

const emit = defineEmits<{
  (e: 'add'): void
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center py-20 px-4 animate-fade-in-up">
    <div class="relative mb-6">
      <div class="w-24 h-24 rounded-full bg-slate-800/50 flex items-center justify-center border border-slate-700">
        <Film class="w-12 h-12 text-slate-500" />
      </div>
      <div class="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg animate-pulse-glow">
        <Plus class="w-4 h-4 text-white" />
      </div>
    </div>
    <h3 class="text-xl font-semibold text-slate-200 mb-2" style="font-family: var(--font-display)">
      {{ title || '暂无影视条目' }}
    </h3>
    <p class="text-slate-400 text-center max-w-sm mb-6">
      {{ description || '点击右上角的「新增」按钮，开始记录你的观影清单吧。' }}
    </p>
    <button
      type="button"
      class="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-medium rounded-xl hover:from-amber-400 hover:to-amber-500 transition-all duration-200 shadow-lg hover:shadow-amber-500/25 hover:-translate-y-0.5 flex items-center gap-2"
      @click="emit('add')"
    >
      <Plus class="w-4 h-4" />
      添加第一个条目
    </button>
  </div>
</template>
