<script setup lang="ts">
import AcademicPage from '~/modules/academic/presentation/pages/AcademicPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'academic.manage' })
useHead({ title: 'Gestión académica' })
</script>

<template><AcademicPage /></template>
