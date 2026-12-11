<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 仅在四个 tab 页显示底部导航
const showTabBar = computed(() => ['today', 'calendar', 'stats', 'mine'].includes(route.name as string))

const tabs = [
  { name: 'today', label: '今日', icon: '✓' },
  { name: 'calendar', label: '日历', icon: '▦' },
  { name: 'stats', label: '统计', icon: '▮' },
  { name: 'mine', label: '我的', icon: '○' }
]

function goTab(name: string) {
  router.push({ name })
}
</script>

<template>
  <div class="phone-shell">
    <div class="app-viewport">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>

      <nav v-if="showTabBar" class="tabbar">
        <button
          v-for="tab in tabs"
          :key="tab.name"
          class="tab-item"
          :class="{ active: route.name === tab.name }"
          @click="goTab(tab.name)"
        >
          <span class="tab-icon">{{ tab.icon }}</span>
          <span class="tab-label">{{ tab.label }}</span>
        </button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.phone-shell {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  background: #E8EBEE;
}

:global(:root.dark) .phone-shell { background: #111; }

.app-viewport {
  width: 100%;
  max-width: 480px;
  min-height: 100vh;
  background: var(--bg);
  position: relative;
  overflow: hidden;
}

.tabbar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  height: calc(56px + var(--safe-bottom));
  padding-bottom: var(--safe-bottom);
  background: var(--card);
  border-top: 1px solid var(--border);
  display: flex;
  z-index: 50;
}

.tab-item {
  flex: 1;
  border: none;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  color: var(--text-3);
  padding: 0;
}

.tab-item.active { color: var(--primary); }

.tab-icon { font-size: 20px; line-height: 1; }
.tab-label { font-size: 11px; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
