<script setup lang="ts">
const sidebarOpen = useState('sidebar-open', () => false)
</script>

<template>
  <div class="app-shell">
    <AppSidebar :open="sidebarOpen" @close="sidebarOpen = false" />
    <div class="app-main">
      <AppHeader @toggle-menu="sidebarOpen = !sidebarOpen" />
      <main class="page-container">
        <slot />
      </main>
    </div>
  </div>
</template>
