import V from './vue-cdn-shim.js';
import DispCard from './components/Card.vue';
import CardColumn from './components/CardColumn.vue';

export function vBind(bind, action) {
    action = action || 'create';
    
    if ($(bind.el).length > 0 && typeof $(bind.el)[0].__vue_app__ !== "undefined") {
        try {
            if (action === 'update') {
                // With reactive data, this shouldn't be needed, but keep for edge cases
                const instance = $(bind.el)[0].__vue_app__._instance;
                if (instance) {
                    instance.proxy.$forceUpdate();
                }
            }
            else if (action === 'destroy') {
                const app = $(bind.el)[0].__vue_app__;
                app.unmount();
                delete $(bind.el)[0].__vue_app__;
                $(bind.el).removeClass('vb');
            }
        }
        catch(e) {
            console.warn('Error during vBind cleanup:', e);
        }
    }
    
    if (action === 'create') {
        if ($(bind.el).length > 0) {
            // Prevent double mounting
            if ($(bind.el)[0].__vue_app__) {
                console.warn(`vBind: App already mounted on ${bind.el}, skipping`);
                return $(bind.el)[0].__vue_app__;
            }
            
            const vueOptions = { ...bind };

            // Pass reactive data directly
            // Since global is already reactive via makeGlobalReactive(), Vue automatically tracks all changes
            if (vueOptions.data && typeof vueOptions.data === 'object') {
                const reactiveData = vueOptions.data;
                vueOptions.data = function() {
                    return reactiveData;
                };
            }

            const app = Vue.createApp(vueOptions);
            // if (!bind.hasOwnProperty('buefy') || bind.buefy) {
            //     app.use(Buefy.default);
            // }
            
            app.mount(bind.el);
            $(bind.el)[0].__vue_app__ = app;
            $(bind.el).addClass('vb');

            return app;
        }
    }
}
let seed=3320//Math.round(Math.random()*10000);
console.log(`Seed: ${seed}`);
function mulberry32(a) {
    return function() {
      var t = a += 0x6D2B79F5;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
}
Math.rand = mulberry32(seed);
function randint(min, max) {
  return Math.floor(Math.rand() * (max - min + 1)) + min;
}


class Card{
    constructor(suit,value){
        this.suit=suit;
        this.val=value;
    }
}
class CardHolder{
    constructor(x_pos,y_pos,card,up){
        this.x_pos=x_pos;
        this.y_pos=y_pos;
        this.card=card ?? new Card();
        this.up=up;
    }
}

export const suit_symbols='♠♣♥♦';
export let cards=Vue.reactive([]);
export let sel_card={x:0,y:0,active:false};
export function setSelection(card){
    // $(`#card-${sel_card.x}-${sel_card.y}`).removeClass('is-selected');
    document.querySelectorAll('.is-selected').forEach(elm=>{
        elm.classList.remove('is-selected');
    });
    
    if(sel_card.x == card.x_pos && sel_card.y == card.y_pos && sel_card.active){
        sel_card.active=false;
    }
    else if(card.up){
        let canMove=sel_card.active && sel_card.x != card.x_pos ? checkCardMove(card.card,card.x_pos) : false;
        console.log(canMove);
        if(canMove){
            console.log(card,sel_card)
            if(cards[card.x_pos][0].card.val==-1 && card.x_pos != 8){
                cards[card.x_pos].pop();
                card.y_pos=-1;
            }
            let move_cards=cards[sel_card.x].splice(sel_card.y,sel_card.x == 7 || card.y_pos == 8 ? 1 : cards[sel_card.x].length-sel_card.y);
            if(card.x_pos == 8){
                let elm=move_cards[0];
                cards[sel_card.x][sel_card.y-1].up=true;
                console.log(card,cards)
                cards[card.x_pos][card.y_pos].card=elm.card;
            }
            else{
                let tot=1;
                while(move_cards.length!=0){
                    let elm=move_cards.shift();
                    elm.x_pos=card.x_pos;
                    elm.y_pos=card.y_pos + (tot++);
                    
                    cards[card.x_pos].push(elm);
                }
            }
            if(sel_card.y >= 1){
                cards[sel_card.x][sel_card.y-1].up=true;
            }
            else{
                cards[sel_card.x].push(new CardHolder(sel_card.x,0,new Card(20,-1),true));
            }
            if(sel_card.x == 7){
                cards[sel_card.x][0].y_pos=0;
                cards[sel_card.x][1].y_pos=1;
                cards[sel_card.x].push(new CardHolder(sel_card.x,2,deck.shift(),true));
            }
            sel_card.active=false;
        }
        else{
            sel_card.x=card.x_pos;
            sel_card.y=card.y_pos;
            sel_card.active=true;
        }
    }


    if(sel_card.active){
        let y=card.y_pos;
        while(true){
            $(`#card-${card.x_pos}-${y}`).addClass('is-selected');
            y++;
            if(y >= cards[card.x_pos].length || card.x_pos == 7){
                break;
            }
        }
    }
}

export function scrollDeck(){
    let elm=cards[7].shift();
    cards[7][0].y_pos=0;
    cards[7][1].y_pos=1;
    deck.push(elm.card);
    cards[7].push(new CardHolder(7,2,deck.shift(),true));
}
let deck=[];
const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function createCard(x_pos, y_pos){
    return `<disp-card :x_pos="${x_pos}" :y_pos="${y_pos}" />`
}

let firstRun=false;
export function runMain(){
    let main_board=$('<div class="main-board" id="main-board"></div>');
    $('body').append(main_board);


    //init the cardholders and deck and then deal them
    createCardHolders();
    createDeck();
    newGame();
    // console.log(deck);
    console.log(cards);

    //init cards / create the cards
    for(let i=0; i<9; i++){
        // let col=$(``);
        main_board.append(`<card-column :col="${i}"/>`)
        // for(let j=0; j<7+13; j++){
        //     // col.append(createCard(i,j));
        // }
        
    }
    // let hand=$(`<div class="hand" id="hand" :key="cards[7]"></div>`)
    // $('body').append(hand);
    // for(let i=0; i<3; i++){
    //     hand.append(`<disp-card :x_pos="7" :y_pos="${i}" :is_end="true" />`)
    // }
    vBind({
        el:`body`,
        data:{
            cards: cards[7],
        },
        components: { DispCard, CardColumn, },
    });
    // vBind({
    //     el:`#hand`,
    //     components: { DispCard, CardColumn, },
    // });


}

function createCardHolders(){
    for(let i=0; i<9; i++){
        cards.push([]);
        // for(let j=0; j<7+13; j++){
        //     cards[i][j]=new CardHolder();
        // }
    }
}

function createDeck(){
    deck=[];
    const decks=[1,2,3,4,5,6,7,8,9,10,11,12,13];
    const suits=[0,1,2,3];//
    for(let i in suits){
        let st=suits[i];
        for(let j in decks){
            let ds=decks[j];
                deck.push(new Card(st,ds));
        }
    }
}
function choiceDeck(){
    let index=randint(0,deck.length-1);
    let elm=deck[index];
    deck.splice(index,1);

    return elm;
}

function newGame(){
    for(let i=0; i<7; i++){
        for(let j=0; j<i+1; j++){
            cards[i][j]=new CardHolder(i,j,choiceDeck(),j < i ? false : true);
        }
    }
    for(let i=0; i<3; i++){
        cards[7][i]=new CardHolder(7,i,choiceDeck(),true);
    }
    for(let i=0; i<4; i++){
        cards[8][i]=new CardHolder(8,i,new Card(30,-1),true);
    }
    let new_deck=[];
    while(deck.length>0){
        new_deck.push(choiceDeck());
    }
    deck=new_deck;
}

function checkCardMove(card,to_col){
    let ccard=cards[sel_card.x][sel_card.y].card;
    console.log(ccard,card,to_col);
    if((( (ccard.suit > 1 && card.suit <= 1) || (ccard.suit <= 1 && card.suit > 1)) && ccard.val < card.val) ||
    (card.suit == 20 && ccard.val == 13) ||
    (card.suit == 30 && ccard.val == 1) ||
    (to_col == 8 && card.suit == ccard.suit && card.val < ccard.val )){// || (card.suit)
        return true;
    }
    return false;
}