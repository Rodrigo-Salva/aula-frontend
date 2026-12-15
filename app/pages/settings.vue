<script setup lang="ts">
import SettingsPage from '~/modules/administration/presentation/pages/SettingsPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'settings.manage' })
useHead({ title: 'Configuración' })
</script>

<template><SettingsPage /></template>
