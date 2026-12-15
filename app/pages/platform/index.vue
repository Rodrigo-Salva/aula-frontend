<script setup lang="ts">
import PlatformSchoolsPage from '~/modules/platform/presentation/pages/PlatformSchoolsPage.vue'
definePageMeta({ layout: 'platform', middleware: 'platform-auth' })
useHead({ title: 'Colegios · Aula Central' })
</script>
<template><PlatformSchoolsPage /></template>
