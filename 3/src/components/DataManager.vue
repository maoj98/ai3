<script setup lang="ts">
import { ref } from 'vue'
import { Download, Upload, ChevronDown, AlertCircle, Check } from 'lucide-vue-next'
import { useMovieStore } from '@/composables/useMovieStore'
import { useFileHandler } from '@/composables/useFileHandler'
import type { MovieItem } from '@/types'

const store = useMovieStore()
const { exportData, importData } = useFileHandler()

const showDropdown = ref(false)
const importMode = ref<'merge' | 'replace'>('merge')
const importError = ref('')
const importSuccess = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

const handleExport = () => {
  if (store.movies.length === 0) {
    alert('没有数据可以导出')
    return
  }
  exportData(store.movies)
  showDropdown.value = false
}

const triggerImport = () => {
  fileInputRef.value?.click()
}

const handleFileChange = async (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  importError.value = ''
  importSuccess.value = false

  try {
    const data = await importData(file)
    if (data.length === 0) {
      importError.value = '文件中没有有效数据'
      return
    }

    const confirmMsg = importMode.value === 'merge'
      ? `确定要合并导入 ${data.length} 条数据吗？\n重复的条目将被跳过。`
      : `确定要覆盖现有数据吗？\n这将删除当前所有 ${store.movies.length} 条数据并替换为导入的 ${data.length} 条数据。`

    if (confirm(confirmMsg)) {
      store.importData(data, importMode.value === 'merge')
      importSuccess.value = true
      setTimeout(() => {
        importSuccess.value = false
        showDropdown.value = false
      }, 2000)
    }
  } catch (err) {
    importError.value = err instanceof Error ? err.message : '导入失败，请检查文件格式'
  }

  target.value = ''
}

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value
  importError.value = ''
  importSuccess.value = false
}

const closeDropdown = () => {
  showDropdown.value = false
  importError.value = ''
  importSuccess.value = false
}
</script>

<template>
  <div class="relative">
    <button
      type="button"
      class="flex items-center gap-2 px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl text-slate-200 hover:bg-slate-700/50 hover:border-slate-500 transition-all"
      @click="toggleDropdown"
    >
      <Upload class="w-4 h-4" />
      数据管理
      <ChevronDown
        class="w-4 h-4 transition-transform duration-200"
        :class="{ 'rotate-180': showDropdown }"
      />
    </button>

    <Transition name="dropdown">
      <div
        v-if="showDropdown"
        class="absolute right-0 top-full mt-2 w-72 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50"
      >
        <div class="p-4 space-y-3">
          <div class="flex items-center gap-2 pb-3 border-b border-slate-700">
            <h4 class="font-medium text-white text-sm">数据导入导出</h4>
          </div>

          <button
            type="button"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-slate-700/50 transition-colors"
            @click="handleExport"
          >
            <Download class="w-4 h-4 text-emerald-400" />
            <div class="text-left flex-1">
              <div class="font-medium">导出数据</div>
              <div class="text-xs text-slate-500">将所有数据保存为 JSON 文件</div>
            </div>
          </button>

          <div class="pt-3 border-t border-slate-700">
            <div class="flex items-center gap-2 mb-3">
              <span class="text-xs font-medium text-slate-400">导入模式:</span>
              <div class="flex gap-2">
                <button
                  type="button"
                  class="px-2.5 py-1 text-xs rounded-lg transition-colors"
                  :class="[
                    importMode === 'merge'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  ]"
                  @click="importMode = 'merge'"
                >
                  合并
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 text-xs rounded-lg transition-colors"
                  :class="[
                    importMode === 'replace'
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  ]"
                  @click="importMode = 'replace'"
                >
                  覆盖
                </button>
              </div>
            </div>

            <button
              type="button"
              class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-slate-700/50 transition-colors"
              @click="triggerImport"
            >
              <Upload class="w-4 h-4 text-amber-400" />
              <div class="text-left flex-1">
                <div class="font-medium">导入数据</div>
                <div class="text-xs text-slate-500">
                  {{ importMode === 'merge' ? '合并导入，保留现有数据' : '覆盖导入，替换所有现有数据' }}
                </div>
              </div>
            </button>
          </div>

          <div
            v-if="importError"
            class="flex items-start gap-2 p-2 bg-red-500/10 border border-red-500/20 rounded-lg"
          >
            <AlertCircle class="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <p class="text-xs text-red-400">{{ importError }}</p>
          </div>

          <div
            v-if="importSuccess"
            class="flex items-center gap-2 p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg"
          >
            <Check class="w-4 h-4 text-emerald-400" />
            <p class="text-xs text-emerald-400">导入成功！</p>
          </div>

          <div class="pt-3 border-t border-slate-700">
            <p class="text-[10px] text-slate-500">
              当前数据: {{ store.movies.length }} 条
            </p>
          </div>
        </div>
      </div>
    </Transition>

    <input
      ref="fileInputRef"
      type="file"
      accept=".json"
      class="hidden"
      @change="handleFileChange"
    />

    <div
      v-if="showDropdown"
      class="fixed inset-0 z-40"
      @click="closeDropdown"
    />
  </div>
</template>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
