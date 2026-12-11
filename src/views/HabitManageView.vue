<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'
import type { Habit } from '@/types'
import HabitFormSheet from '@/components/HabitFormSheet.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const store = useDataStore()
const router = useRouter()

const showForm = ref(false)
const editHabit = ref<Habit | null>(null)
const confirmShow = ref(false)
const confirmContent = ref('')
const deleteId = ref('')

const list = computed(() => store.allHabits.map((h) => ({
  ...h,
  total: store.total(h.id)
})))

function onAdd() {
  editHabit.value = null
  showForm.value = true
}
function onEdit(h: Habit) {
  editHabit.value = h
  showForm.value = true
}
function onFormSubmit(payload: { id: string; name: string; icon: string; color: string }) {
  if (payload.id) store.updateHabit(payload.id, payload)
  else store.addHabit(payload)
  showForm.value = false
}
function onDelete(h: Habit) {
  deleteId.value = h.id
  confirmContent.value = `「${h.name}」及其全部 ${store.total(h.id)} 天打卡记录将被删除，此操作不可恢复。`
  confirmShow.value = true
}
function onConfirmDelete() {
  store.deleteHabit(deleteId.value)
  confirmShow.value = false
}
</script>

<template>
  <div class="habit-manage-view">
    <header class="header">
      <button class="back-btn" @click="router.back()">‹</button>
      <span class="header-title">习惯管理</span>
      <button class="add-btn" @click="onAdd">＋ 新增</button>
    </header>

    <main class="content">
      <div class="card habit-list">
        <div v-for="h in list" :key="h.id" class="habit-row">
          <span class="habit-icon" :style="{ background: h.color + '1A' }">{{ h.icon }}</span>
          <div class="habit-info">
            <div class="habit-name">{{ h.name }}</div>
            <div class="habit-meta">{{ h.status === 1 ? '启用中' : '已禁用' }} · 累计 {{ h.total }} 天</div>
          </div>
          <input type="checkbox" class="switch" :checked="h.status === 1" @change="store.toggleHabitStatus(h.id)" />
          <button class="op-btn" @click="onEdit(h)">✎</button>
          <button class="op-btn delete" @click="onDelete(h)">🗑</button>
        </div>
        <div v-if="!list.length" class="empty">还没有习惯，点击右上角新增</div>
      </div>
      <div class="tip">禁用后习惯不再出现在今日列表，历史记录保留；删除将同步删除该习惯的全部打卡记录。</div>
    </main>

    <HabitFormSheet :show="showForm" :habit="editHabit" @close="showForm = false" @submit="onFormSubmit" />
    <ConfirmDialog
      :show="confirmShow" title="删除这个习惯？" :content="confirmContent"
      confirm-text="删除" :danger="true"
      @cancel="confirmShow = false" @confirm="onConfirmDelete"
    />
  </div>
</template>

<style scoped>
.habit-manage-view { min-height: 100vh; background: var(--bg); }
.header { display: flex; align-items: center; gap: 10px; padding: 14px 16px; background: var(--card); border-bottom: 1px solid var(--border); }
.back-btn { background: transparent; border: none; font-size: 26px; color: var(--text-2); padding: 0 4px; }
.header-title { flex: 1; font-size: 17px; font-weight: 700; color: var(--text-1); }
.add-btn { background: var(--primary-soft); color: var(--primary); border: none; border-radius: 16px; padding: 7px 14px; font-size: 13px; font-weight: 600; }
.content { padding: 16px; }
.habit-list { padding: 2px 14px; }
.habit-row { display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--border); }
.habit-row:last-child { border-bottom: none; }
.habit-icon { width: 40px; height: 40px; border-radius: 11px; display: flex; align-items: center; justify-content: center; font-size: 20px; margin-right: 10px; flex-shrink: 0; }
.habit-info { flex: 1; min-width: 0; }
.habit-name { font-size: 14px; font-weight: 600; color: var(--text-1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.habit-meta { font-size: 11px; color: var(--text-3); margin-top: 2px; }
.op-btn { width: 30px; height: 30px; border-radius: 9px; background: var(--border); border: none; font-size: 14px; margin-left: 6px; color: var(--text-2); }
.op-btn.delete { color: #E57373; }
.empty { text-align: center; color: var(--text-3); font-size: 13px; padding: 40px 0; }
.tip { font-size: 11px; color: var(--text-3); line-height: 1.6; padding: 12px 4px; }
.switch { appearance: none; width: 38px; height: 21px; border-radius: 11px; background: #ccc; position: relative; cursor: pointer; transition: background 0.2s; flex-shrink: 0; }
.switch:checked { background: var(--primary); }
.switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 17px; height: 17px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
.switch:checked::after { transform: translateX(17px); }
</style>
