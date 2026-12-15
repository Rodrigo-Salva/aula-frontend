<script setup lang="ts">
import DashboardPage from '~/modules/dashboard/presentation/pages/DashboardPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'students.view' })
useHead({ title: 'Panel general' })
</script>

<template><DashboardPage /></template>
