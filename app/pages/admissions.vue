<script setup lang="ts">
import AdmissionsPage from '~/modules/admissions/presentation/pages/AdmissionsPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'admissions.view' })
useHead({ title: 'Admisiones' })
</script>

<template><AdmissionsPage /></template>
