<script setup lang="ts">
import GradesPage from '~/modules/teaching/presentation/pages/GradesPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'teaching.view' })
useHead({ title: 'Calificaciones' })
</script>

<template><GradesPage /></template>
