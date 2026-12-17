<script setup lang="ts">
import { Building2, LogOut, ShieldCheck } from '@lucide/vue'
import { usePlatformSession } from '~/modules/platform/application/usePlatformSession'
import PlatformSecurityDialog from '~/modules/platform/presentation/components/PlatformSecurityDialog.vue'
const { user, logout } = usePlatformSession()
const securityOpen = ref(false)
</script>

<template><div class="platform-shell"><header><div class="platform-brand"><div><Building2 :size="22" /></div><span><strong>Aula Central</strong><small>Administración de plataforma</small></span></div><div class="platform-user"><span>{{ user?.name }}</span><button class="icon-button" title="Seguridad de la cuenta" aria-label="Seguridad de la cuenta" @click="securityOpen = true"><ShieldCheck :size="18" /></button><button class="icon-button" title="Cerrar sesión" @click="logout"><LogOut :size="18" /></button></div></header><main><slot /></main><PlatformSecurityDialog :open="securityOpen" @close="securityOpen = false" /></div></template>

<style scoped>
.platform-shell{min-height:100vh;background:var(--canvas)}header{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:17px max(24px,calc((100vw - 1280px)/2));border-bottom:1px solid var(--line);background:#102d25;color:#fff}.platform-brand,.platform-user{display:flex;align-items:center;gap:11px}.platform-brand>div{display:grid;width:40px;height:40px;place-items:center;border-radius:12px;background:#f4c875;color:#17382f}.platform-brand span{display:grid}.platform-brand small{color:#a9c5ba}.platform-user .icon-button{color:#fff;background:transparent;border-color:#49675f}main{width:min(1280px,100%);margin:auto;padding:34px 24px 64px}
</style>
