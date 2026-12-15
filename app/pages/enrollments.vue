<script setup lang="ts">
import EnrollmentsPage from '~/modules/enrollments/presentation/pages/EnrollmentsPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'enrollments.view' })
useHead({ title: 'Matrículas' })
</script>

<template><EnrollmentsPage /></template>
