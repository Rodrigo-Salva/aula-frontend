<script setup lang="ts">import ResetPasswordPage from '~/modules/authentication/presentation/pages/ResetPasswordPage.vue';definePageMeta({layout:'auth',middleware:'guest'});useHead({title:'Nueva contraseña'})</script>
<template><ResetPasswordPage/></template>
