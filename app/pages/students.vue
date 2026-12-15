<script setup lang="ts">
import StudentsPage from '~/modules/students/presentation/pages/StudentsPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'students.view' })
useHead({ title: 'Estudiantes' })
</script>

<template><StudentsPage /></template>
