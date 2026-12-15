<script setup lang="ts">
import PlatformLoginPage from '~/modules/platform/presentation/pages/PlatformLoginPage.vue'
definePageMeta({ layout: 'auth', middleware: 'platform-guest' })
useHead({ title: 'Administración central' })
</script>
<template><PlatformLoginPage /></template>
