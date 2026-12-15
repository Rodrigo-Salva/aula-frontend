<script setup lang="ts">
import AttendancePage from '~/modules/teaching/presentation/pages/AttendancePage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'teaching.view' })
useHead({ title: 'Asistencia' })
</script>

<template><AttendancePage /></template>
