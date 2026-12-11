<script setup lang="ts">
import type { Habit } from '@/types'

defineProps<{
  habit: Habit
  checked: boolean
  subtitle: string
  showCheck?: boolean
}>()

const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <div class="habit-item" @click="emit('toggle')">
    <div class="habit-icon" :style="{ background: habit.color + '1A', color: habit.color }">{{ habit.icon }}</div>
    <div class="habit-info">
      <span class="habit-name">{{ habit.name }}</span>
      <span class="habit-subtitle">{{ subtitle }}</span>
    </div>
    <div
      v-if="showCheck !== false"
      class="check-btn"
      :class="{ checked }"
      :style="checked ? { background: habit.color, borderColor: habit.color } : {}"
    >
      <span v-if="checked" class="check-mark">✓</span>
    </div>
  </div>
</template>

<style scoped>
.habit-item {
  display: flex;
  align-items: center;
  padding: 13px 0;
  border-bottom: 1px solid var(--border);
  cursor: pointer;
}
.habit-item:last-child { border-bottom: none; }
.habit-item:active { opacity: 0.7; }
.habit-icon {
  width: 44px; height: 44px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-size: 23px; flex-shrink: 0; margin-right: 12px;
}
.habit-info { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.habit-name {
  font-size: 14px; font-weight: 600; color: var(--text-1);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.habit-subtitle { font-size: 12px; color: var(--text-3); margin-top: 2px; }
.check-btn {
  width: 34px; height: 34px; border-radius: 50%;
  border: 2px solid var(--border);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; margin-left: 10px; transition: transform 0.12s;
}
.check-btn:active { transform: scale(0.88); }
.check-btn.checked { border-width: 0; }
.check-mark { color: #fff; font-size: 19px; font-weight: 700; }
</style>
