<script setup lang="ts">
import CommunicationsPage from '~/modules/communications/presentation/pages/CommunicationsPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'communications.view' })
useHead({ title: 'Comunicados' })
</script>

<template><CommunicationsPage /></template>
