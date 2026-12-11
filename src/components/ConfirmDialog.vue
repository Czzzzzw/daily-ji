<script setup lang="ts">
withDefaults(defineProps<{
  show: boolean
  title?: string
  content?: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
}>(), {
  title: '确认操作',
  content: '',
  confirmText: '确认',
  cancelText: '取消',
  danger: false
})

const emit = defineEmits<{ cancel: []; confirm: [] }>()
</script>

<template>
  <div v-if="show" class="mask" @click.self="emit('cancel')">
    <div class="dialog">
      <div class="dialog-title">{{ title }}</div>
      <div class="dialog-content">{{ content }}</div>
      <div class="dialog-actions">
        <button class="btn btn-ghost" @click="emit('cancel')">{{ cancelText }}</button>
        <button class="btn" :class="danger ? 'btn-danger' : 'btn-primary'" @click="emit('confirm')">{{ confirmText }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mask { display: flex; align-items: center; justify-content: center; padding: 20px; }
.dialog { width: 100%; max-width: 320px; background: var(--card); border-radius: 18px; padding: 26px 22px 18px; box-shadow: 0 12px 40px rgba(0,0,0,0.12); }
.dialog-title { font-size: 17px; font-weight: 700; color: var(--text-1); text-align: center; margin-bottom: 10px; }
.dialog-content { font-size: 13px; color: var(--text-2); line-height: 1.6; text-align: center; margin-bottom: 22px; }
.dialog-actions { display: flex; gap: 10px; }
.dialog-actions .btn { flex: 1; margin: 0; }
.btn-danger { background: #E57373; color: #fff; border: none; border-radius: 10px; }
</style>
