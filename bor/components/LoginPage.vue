<script setup>
    import { ref } from 'vue';
    import { page, getId, getText, client, warn } from '../temp-bored.js';

    // const warn = ref('');

    function authUser(){
        const username=getId('user_input');
        const pass=getId('pass_input');

        let user_input=getText(username);
        let pass_input=getText(pass,{clear: true});
        client.publish('/auth',{
            sent: 'client',
            user: user_input,
            pass: pass_input,
        });
    }
</script>
<template>
    <div id="loginPage" class="login-page" v-if="page == 'login'" :key="page">
        <div id="loginStuff">
            <span>Username:</span>
            <input type="text" placeholder="Username" id="user_input">
            <span>Password:</span>
            <input type="password" placeholder="Password" id="pass_input">
            <br>
            <button id="loginBtn" @click="authUser()">Login!</button>
            <span v-show="warn != ''" v-html="warn"></span>
        </div>
    </div>
</template>