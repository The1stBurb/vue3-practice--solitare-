import TabSetter from './components/TabSetter.vue';
import { ref } from "vue";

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
export function getId(id){return document.getElementById(id);}
export function getText(elm,args){
    let txt=elm.value;
    if(args){
        if(args.clear){
           elm.value='';
        }
    }
    return txt;
}

export const client = new Faye.Client('http://localhost:8000/faye');
function gotMessage(message){
    console.log('has message',message);
}
client.subscribe('/messages', gotMessage);

client.subscribe('/auth',authMessage);
function authMessage(msg){
    console.log('recieved auth message',msg);
    if(msg.sent == 'client')return;

    if(msg.authed){
        page='main';
        console.log('msg is authed',page)
    }
    else{
        warn.value="Invalid password or username!";
    }
}

// setTimeout(sendMsg,200);
// function sendMsg(){
//     console.log('sedning message!');
//     client.publish('/messages', {
        
//         text: 'Hello, World!'
//     });
// }


let client_name='';
export let need_login=true;
export let page='login';
export const warn = ref('');

function getClientMessage(){
    let msg=msgInput.value;
    msgInput.value='';
    return msg;
}
function sendClientMessage(client_name,client_text,client_timestamp,recipient){
    client.publish('/messages', {
        sender_name: client_name,
        text: client_text,
        ts: client_timestamp,
        recipient: recipient ?? false,
    });
}
function sendMessage(){
    let client_text=getClientMessage();
    let ts=new Date().toUTCString();
    sendClientMessage(client_name,client_text,ts);
}


export function buildPages(){

    $('body').append('<tab-setter>');
    vBind({
        el: 'body',
        components: { TabSetter },
    });
    
    const msgInput=document.getElementById('dataInput');
    const sendMsg=document.getElementById('sendBtn');

    sendMsg.addEventListener('click', sendMessage);
}
// $('body').append(`
//     <b-tabs id="mainTabs">
//     <b-tab-item class="sticky" :visible="showLogin" :label="login"></b-tab-item>

//     </b-tabs>
//     `); 