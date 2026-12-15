<script setup lang="ts">
import UsersPage from '~/modules/administration/presentation/pages/UsersPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'users.view' })
useHead({ title: 'Usuarios' })
</script>

<template><UsersPage /></template>
