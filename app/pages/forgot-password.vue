<script setup lang="ts">import ForgotPasswordPage from '~/modules/authentication/presentation/pages/ForgotPasswordPage.vue';definePageMeta({layout:'auth',middleware:'guest'});useHead({title:'Recuperar contraseña'})</script>
<template><ForgotPasswordPage/></template>
