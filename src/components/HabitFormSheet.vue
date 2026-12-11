<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Habit } from '@/types'
import { ICON_OPTIONS, COLOR_OPTIONS } from '@/utils/storage'

const props = defineProps<{ show: boolean; habit: Habit | null }>()
const emit = defineEmits<{
  close: []
  submit: [payload: { id: string; name: string; icon: string; color: string }]
}>()

const name = ref('')
const icon = ref('📖')
const color = ref('#4CAF93')
const isEdit = ref(false)

watch(() => [props.show, props.habit], () => {
  if (props.show) {
    isEdit.value = !!props.habit?.id
    name.value = props.habit?.name || ''
    icon.value = props.habit?.icon || '📖'
    color.value = props.habit?.color || '#4CAF93'
  }
}, { immediate: true })

function submit() {
  const trimmed = name.value.trim()
  if (!trimmed) {
    alert('请输入习惯名称')
    return
  }
  emit('submit', { id: props.habit?.id || '', name: trimmed, icon: icon.value, color: color.value })
}
</script>

<template>
  <div v-if="show" class="mask" @click.self="emit('close')">
    <div class="bottom-sheet">
      <div class="sheet-handle"></div>
      <div class="sheet-header">
        <span class="sheet-title">{{ isEdit ? '编辑习惯' : '新增习惯' }}</span>
        <button class="close-btn" @click="emit('close')">×</button>
      </div>
      <div class="sheet-body">
        <div class="field">
          <div class="field-label">习惯名称</div>
          <input v-model="name" class="name-input" maxlength="20" placeholder="例如：晨间阅读 20 分钟" />
        </div>
        <div class="field">
          <div class="field-label">图标</div>
          <div class="icon-grid">
            <button
              v-for="ic in ICON_OPTIONS" :key="ic"
              class="icon-cell" :class="{ active: icon === ic }"
              @click="icon = ic"
            >{{ ic }}</button>
          </div>
        </div>
        <div class="field">
          <div class="field-label">颜色标签</div>
          <div class="color-row">
            <button
              v-for="c in COLOR_OPTIONS" :key="c"
              class="color-cell" :class="{ active: color === c }"
              :style="{ background: c }"
              @click="color = c"
            ><span v-if="color === c">✓</span></button>
          </div>
        </div>
      </div>
      <div class="sheet-actions">
        <button class="btn btn-ghost" @click="emit('close')">取消</button>
        <button class="btn btn-primary" @click="submit">{{ isEdit ? '保存修改' : '添加习惯' }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sheet-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px 10px; border-bottom: 1px solid var(--border); }
.sheet-title { font-size: 17px; font-weight: 700; color: var(--text-1); }
.close-btn { width: 30px; height: 30px; border-radius: 50%; border: none; background: var(--border); color: var(--text-3); font-size: 20px; }
.sheet-body { padding: 14px 20px; overflow-y: auto; max-height: 58vh; }
.field { margin-bottom: 20px; }
.field-label { font-size: 13px; color: var(--text-2); margin-bottom: 8px; }
.name-input { width: 100%; height: 44px; background: var(--border); border-radius: 10px; padding: 0 14px; font-size: 14px; color: var(--text-1); border: none; outline: none; }
.name-input::placeholder { color: var(--text-3); }
.icon-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.icon-cell { height: 46px; border-radius: 10px; border: 2px solid var(--border); background: transparent; font-size: 22px; }
.icon-cell.active { border-color: var(--primary); background: var(--primary-soft); }
.color-row { display: flex; gap: 10px; flex-wrap: wrap; }
.color-cell { width: 34px; height: 34px; border-radius: 50%; border: none; color: #fff; font-size: 16px; }
.color-cell.active { box-shadow: 0 0 0 3px var(--card), 0 0 0 5px currentColor; }
.sheet-actions { display: flex; gap: 10px; padding: 12px 20px; border-top: 1px solid var(--border); }
.sheet-actions .btn { flex: 1; margin: 0; }
</style>
