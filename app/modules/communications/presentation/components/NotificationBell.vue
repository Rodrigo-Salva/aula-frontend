<script setup lang="ts">
import { Bell } from '@lucide/vue'
import { useUnreadAnnouncements } from '../../application/useUnreadAnnouncements'

const { items, total, refresh } = useUnreadAnnouncements()
const route = useRoute()
const open = ref(false)

onMounted(refresh)
watch(() => route.fullPath, () => { open.value = false; refresh() })

function toggle() {
  open.value = !open.value
  if (open.value) refresh()
}
async function visit(id?: number) {
  open.value = false
  await navigateTo(id ? { path: '/announcements', query: { item: id } } : '/announcements')
}
</script>

<template>
  <div class="bell" @keydown.esc="open = false">
    <button class="icon-button" :aria-label="total ? `Notificaciones: ${total} sin leer` : 'Notificaciones'" :aria-expanded="open" @click="toggle">
      <Bell :size="19" />
      <span v-if="total" class="count">{{ total > 9 ? '9+' : total }}</span>
    </button>
    <template v-if="open">
      <div class="backdrop" @click="open = false" />
      <div class="menu card">
        <p class="title">Comunicados sin leer</p>
        <button v-for="item in items" :key="item.id" class="entry" @click="visit(item.id)">
          <strong>{{ item.title }}</strong><span>{{ item.body }}</span>
        </button>
        <p v-if="!items.length" class="empty">Estás al día.</p>
        <button class="all" @click="visit()">Ver todos los comunicados</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.bell{position:relative}.icon-button{position:relative}.count{position:absolute;top:-6px;right:-6px;display:grid;min-width:18px;height:18px;padding:0 4px;place-items:center;border-radius:99px;background:var(--danger);color:#fff;font-size:11px;font-weight:700}.backdrop{position:fixed;inset:0;z-index:30}.menu{position:absolute;top:47px;right:0;z-index:31;display:grid;width:min(320px,calc(100vw - 32px));padding:8px;box-shadow:var(--shadow)}.title{margin:6px 8px;color:var(--muted);font-size:12px;font-weight:700}.entry{display:grid;gap:3px;padding:9px 8px;border:0;border-radius:9px;background:none;text-align:left;cursor:pointer}.entry:hover{background:var(--primary-soft)}.entry span{overflow:hidden;color:var(--muted);font-size:12px;text-overflow:ellipsis;white-space:nowrap}.empty{margin:4px 8px 10px}.all{padding:10px;border:0;border-top:1px solid var(--line);background:none;color:var(--primary);font-weight:700;cursor:pointer}@media(max-width:600px){.menu{position:fixed;top:66px;right:16px}}
</style>
