<script setup lang="ts">
import BillingReportPage from '~/modules/billing/presentation/pages/BillingReportPage.vue'

definePageMeta({ middleware: ['auth', 'role'], permission: 'billing.view' })
useHead({ title: 'Reporte de caja' })
</script>

<template><BillingReportPage /></template>
