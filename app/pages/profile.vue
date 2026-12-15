<script setup lang="ts">import ProfilePage from '~/modules/authentication/presentation/pages/ProfilePage.vue';definePageMeta({middleware:'auth'});useHead({title:'Mi perfil'})</script>
<template><ProfilePage/></template>
