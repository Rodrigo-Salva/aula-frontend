<script setup lang="ts">
import PortalPage from '~/modules/family/presentation/pages/PortalPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'portal.view' })
useHead({ title: 'Mi familia' })
</script>

<template><PortalPage /></template>
