<script setup>
    import { ref } from "vue";

    import { cards, suit_symbols, sel_card, setSelection } from '../main.js';

    const { x_pos, y_pos, is_end } = defineProps({
        x_pos: {type: Number},
        y_pos: {type: Number},
        is_end: {type: Boolean },
    });

    const card=ref(cards[x_pos][y_pos]);
    const select=ref(sel_card);

    function getSuit(){
        let suit=card.value.card.suit;
        if(suit == 20){
            return '';
        }
        return suit_symbols[suit];
    }

    function getVal(){
        let val=card.value.card.val;
        if(val == -1){
            return '';
        }
        if(val >= 11 && val <= 13){
            return 'JQK'[val-11];
        }
        if(val == 1){
            return 'A';
        }
        return val;
    }

    function getClasses(){
        return;
    }
    function getId(){
        return 'card-' + x_pos.toString() + '-' + y_pos.toString()
    }
</script>
<template>
    <div 
      :class="'card '+ ( card.up ? 'face-up' : 'face-down' ) + ' card-'+(is_end ? 'full' : 'half') + (card.card.suit > 1 ? ' red' : ' black') "
      :id="getId()" 
      v-show="card.card" 
      @click="setSelection(card)"
      ><!--  && card.card.suit != undefined && card.card.val != undefined
      :key="cards[x_pos]" -->

        <span v-show="card.up">{{ getVal() }}{{ getSuit() }}</span>
        <span v-show="is_end && card.up" class="bottom">{{ getVal() }}{{ getSuit() }}</span>
    </div>
</template>