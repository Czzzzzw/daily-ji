<script setup lang="ts">
import { computed, watch, ref } from 'vue'
import { useDataStore } from '@/stores/data'
import { dateHeading, formatDate } from '@/utils/date'
import HabitItem from './HabitItem.vue'
import MoodPicker from './MoodPicker.vue'

const props = defineProps<{ show: boolean; date: string }>()
const emit = defineEmits<{ close: []; changed: [] }>()

const store = useDataStore()
const moodLevel = ref(0)
const remark = ref('')

const canEdit = computed(() => props.date <= formatDate(new Date()))

const habitList = computed(() => store.habits.map((h) => {
  const checked = store.checked(h.id, props.date)
  const streak = store.streak(h.id)
  return {
    habit: h,
    checked,
    subtitle: checked ? (streak > 0 ? `已连续 ${streak} 天` : '已完成') : '未完成'
  }
}))

watch(() => [props.show, props.date], () => {
  if (props.show && props.date) {
    const m = store.moodOf(props.date)
    moodLevel.value = m?.level || 0
    remark.value = m?.remark || ''
  }
}, { immediate: true })

function toggle(habitId: string) {
  if (!canEdit.value) return
  store.toggleCheckIn(habitId, props.date)
  emit('changed')
}

function onMoodChange(level: number) {
  if (!canEdit.value) return
  moodLevel.value = level
  if (level === 0) store.removeMood(props.date)
  else store.setMood(props.date, level, remark.value)
  emit('changed')
}

function onRemarkChange(value: string) {
  remark.value = value
  if (moodLevel.value > 0 && canEdit.value) store.setMood(props.date, moodLevel.value, value)
  emit('changed')
}
</script>

<template>
  <div v-if="show" class="mask" @click.self="emit('close')">
    <div class="bottom-sheet">
      <div class="sheet-handle"></div>
      <div class="sheet-header">
        <span class="sheet-title">{{ dateHeading(date) }}</span>
        <div class="header-right">
          <span v-if="canEdit" class="editable-tag">可补卡</span>
          <button class="close-btn" @click="emit('close')">×</button>
        </div>
      </div>
      <div class="sheet-body">
        <div class="sheet-section">
          <div class="section-label">习惯打卡</div>
          <div class="habit-list card">
            <HabitItem
              v-for="item in habitList" :key="item.habit.id"
              :habit="item.habit" :checked="item.checked" :subtitle="item.subtitle"
              @toggle="toggle(item.habit.id)"
            />
            <div v-if="habitList.length === 0" class="no-habit">暂无习惯</div>
          </div>
        </div>
        <div class="sheet-section">
          <div class="section-label">当日心情</div>
          <div class="mood-box card">
            <MoodPicker
              :model-value="moodLevel" :remark="remark" :editable="canEdit"
              placeholder="当日备注（选填，最多 200 字）"
              @update:model-value="onMoodChange"
              @update:remark="onRemarkChange"
            />
          </div>
        </div>
        <div class="sheet-tip">历史补卡没有时间范围限制；单日同一习惯仅可打卡一次。</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sheet-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px 10px; border-bottom: 1px solid var(--border); }
.sheet-title { font-size: 16px; font-weight: 700; color: var(--text-1); }
.header-right { display: flex; align-items: center; gap: 8px; }
.editable-tag { font-size: 11px; color: var(--primary); background: var(--primary-soft); padding: 2px 8px; border-radius: 6px; }
.close-btn { width: 28px; height: 28px; border-radius: 50%; border: none; background: var(--border); color: var(--text-3); font-size: 18px; }
.sheet-body { padding: 12px 20px 24px; overflow-y: auto; max-height: 66vh; }
.sheet-section { margin-bottom: 16px; }
.section-label { font-size: 12px; color: var(--text-3); margin-bottom: 6px; }
.habit-list { padding: 2px 14px; }
.no-habit { text-align: center; color: var(--text-3); padding: 20px; font-size: 13px; }
.mood-box { padding: 14px; }
.sheet-tip { font-size: 11px; color: var(--text-3); line-height: 1.6; }
</style>
