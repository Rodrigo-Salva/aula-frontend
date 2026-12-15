<script setup lang="ts">
import TeachersPage from '~/modules/teaching/presentation/pages/TeachersPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'academic.manage' })
useHead({ title: 'Docentes' })
</script>

<template><TeachersPage /></template>
