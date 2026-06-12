<script setup>
    import DispCard from './Card.vue';
    import { ref } from 'vue';

    import { cards, scrollDeck } from '../main.js';

    const { col } = defineProps({
            col: {type: Number},
        });
    const col_cards=ref(cards[col]);
</script>
<template>
    <div class="card-column" :id="'column-' + col" :key="cards[col]">
        <!-- :key="cards" -->
        <disp-card :x_pos="col" :y_pos="parseInt(index)" :is_end="parseInt(index) == col_cards.length-1" v-for="(card,index) in col_cards" :key="card"/>
        <button v-if="col == 7" @click="scrollDeck()">Next Card</button>
    </div>
</template>