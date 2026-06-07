<script setup lang="ts">
import { ref, computed } from 'vue'
import { Star } from 'lucide-vue-next'

const props = defineProps<{
  modelValue: number
  readonly?: boolean
  size?: 'sm' | 'md' | 'lg'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
}>()

const hoverRating = ref(0)

const displayRating = computed(() => hoverRating.value || props.modelValue)

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm': return 'w-4 h-4'
    case 'lg': return 'w-7 h-7'
    default: return 'w-5 h-5'
  }
})

const setRating = (rating: number) => {
  if (props.readonly) return
  emit('update:modelValue', rating)
}

const setHover = (rating: number) => {
  if (props.readonly) return
  hoverRating.value = rating
}

const clearHover = () => {
  hoverRating.value = 0
}
</script>

<template>
  <div class="flex items-center gap-0.5" @mouseleave="clearHover">
    <button
      v-for="star in 5"
      :key="star"
      type="button"
      class="star-btn transition-all duration-150 focus:outline-none"
      :class="{ 'cursor-pointer': !readonly, 'cursor-default': readonly }"
      @click="setRating(star)"
      @mouseenter="setHover(star)"
    >
      <Star
        :class="[
          sizeClasses,
          'transition-all duration-150',
          star <= displayRating
            ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.5)]'
            : 'text-slate-600 hover:text-slate-400'
        ]"
      />
    </button>
    <span
      v-if="modelValue > 0"
      class="ml-2 text-sm text-slate-400 font-medium"
    >
      {{ modelValue.toFixed(1) }}
    </span>
  </div>
</template>

<style scoped>
.star-btn:hover Star {
  transform: scale(1.15);
}
</style>
