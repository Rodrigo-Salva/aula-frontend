<script setup lang="ts">
import LoginPage from '~/modules/authentication/presentation/pages/LoginPage.vue'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Ingresar' })
</script>

<template><LoginPage /></template>
