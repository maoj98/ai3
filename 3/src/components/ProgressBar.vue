<script setup lang="ts">
import { computed } from 'vue'
import { calculateProgress, isCompleted } from '@/utils/helpers'

const props = defineProps<{
  current: number
  total: number
  showLabel?: boolean
  editable?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:current', value: number): void
}>()

const progress = computed(() => calculateProgress(props.current, props.total))
const completed = computed(() => isCompleted(props.current, props.total))

const handleClick = (e: MouseEvent) => {
  if (!props.editable) return
  const target = e.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const x = e.clientX - rect.left
  const percentage = x / rect.width
  const newValue = Math.round(percentage * props.total)
  emit('update:current', newValue)
}
</script>

<template>
  <div class="w-full">
    <div
      class="relative h-2 bg-slate-700 rounded-full overflow-hidden group"
      :class="{ 'cursor-pointer': editable }"
      @click="handleClick"
    >
      <div
        class="absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out"
        :class="[
          completed
            ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
            : 'bg-gradient-to-r from-amber-500 to-amber-400',
          editable && 'group-hover:from-amber-400 group-hover:to-amber-300'
        ]"
        :style="{ width: `${progress}%` }"
      />
      <div
        v-if="editable"
        class="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-200"
      />
    </div>
    <div
      v-if="showLabel"
      class="flex justify-between items-center mt-1.5 text-xs"
    >
      <span class="text-slate-400">
        进度: {{ current }} / {{ total }}
      </span>
      <span
        class="font-semibold"
        :class="completed ? 'text-emerald-400' : 'text-amber-400'"
      >
        {{ progress.toFixed(0) }}%
        <span v-if="completed" class="ml-1">✓</span>
      </span>
    </div>
  </div>
</template>
