<script setup>
    import LoginPage from './LoginPage.vue';

    import { page } from '../temp-bored.js';

</script>
<template>
    <login-page />
    <span>yoyoyo</span>
    <div v-show="page == 'main'" :key="page">
        <span>yep here is it</span>
    </div> 
</template>