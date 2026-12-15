<script setup lang="ts">
import RolesPage from '~/modules/administration/presentation/pages/RolesPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'settings.manage' })
useHead({ title: 'Roles y permisos' })
</script>

<template><RolesPage /></template>
