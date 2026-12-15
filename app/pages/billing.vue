<script setup lang="ts">
import BillingPage from '~/modules/billing/presentation/pages/BillingPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'billing.view' })
useHead({ title: 'Caja y pagos' })
</script>

<template><BillingPage /></template>
