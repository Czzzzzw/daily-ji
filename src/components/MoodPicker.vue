<script setup lang="ts">
import { ref } from 'vue'
import { MOODS } from '@/utils/storage'

const props = withDefaults(defineProps<{
  modelValue: number
  remark: string
  placeholder?: string
  editable?: boolean
}>(), {
  placeholder: '先选一个心情，再写点什么（选填）',
  editable: true
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  'update:remark': [value: string]
}>()

const saved = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

function flashSaved() {
  saved.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => { saved.value = false }, 1800)
}

function select(level: number) {
  emit('update:modelValue', props.modelValue === level ? 0 : level)
  flashSaved()
}

function onInput(e: Event) {
  emit('update:remark', (e.target as HTMLTextAreaElement).value)
  flashSaved()
}
</script>

<template>
  <div class="mood-picker">
    <div class="mood-row">
      <button
        v-for="m in MOODS"
        :key="m.level"
        class="mood-item"
        :class="{ selected: modelValue === m.level }"
        :style="{
          background: modelValue === m.level ? m.soft : 'var(--border)',
          borderColor: modelValue === m.level ? m.color : 'transparent'
        }"
        @click="select(m.level)"
      >
        <span class="emoji" :style="{ background: m.color }">{{ m.emoji }}</span>
        <span class="mood-name" :style="{ color: modelValue === m.level ? m.color : 'var(--text-2)' }">{{ m.name }}</span>
      </button>
    </div>
    <div class="remark-box">
      <textarea
        v-if="editable"
        class="remark-input"
        :value="remark"
        maxlength="200"
        :placeholder="placeholder"
        @input="onInput"
      />
      <span v-else class="remark-readonly">{{ remark || '暂无备注' }}</span>
      <span class="counter">{{ remark.length }}/200</span>
    </div>
    <div v-if="editable" class="save-hint">
      <span v-if="saved" class="saved">✓ 已自动保存</span>
      <span v-else class="idle">选择心情或输入内容后自动保存，无需提交</span>
    </div>
  </div>
</template>

<style scoped>
.mood-row { display: flex; justify-content: space-between; margin-bottom: 12px; }
.mood-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 2px 8px;
  border-radius: 12px;
  border: 2px solid transparent;
  margin: 0 2px;
  background: transparent;
  transition: transform 0.15s;
}
.mood-item:active { transform: scale(0.94); }
.emoji {
  width: 38px; height: 38px; border-radius: 50%;
  color: #fff; font-size: 22px;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 6px; box-shadow: 0 3px 8px rgba(0,0,0,0.08);
}
.mood-name { font-size: 12px; line-height: 1.2; }
.remark-box { position: relative; background: var(--border); border-radius: 12px; padding: 12px 12px 20px; min-height: 64px; }
.remark-input, .remark-readonly {
  width: 100%; font-size: 14px; color: var(--text-1);
  line-height: 1.5; min-height: 42px; border: none; background: transparent; resize: none; outline: none;
}
.remark-input::placeholder { color: var(--text-3); }
.remark-readonly { color: var(--text-2); }
.counter { position: absolute; right: 10px; bottom: 6px; font-size: 11px; color: var(--text-3); }
.save-hint { margin-top: 8px; font-size: 11px; line-height: 1.4; padding: 0 2px; }
.save-hint .saved { color: var(--primary); font-weight: 600; }
.save-hint .idle { color: var(--text-3); }
</style>
