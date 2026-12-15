<script setup lang="ts">
import AuditPage from '~/modules/administration/presentation/pages/AuditPage.vue'
definePageMeta({ middleware: ['auth', 'role'], permission: 'audit.view' })
useHead({ title: 'Auditoría' })
</script>
<template><AuditPage /></template>
