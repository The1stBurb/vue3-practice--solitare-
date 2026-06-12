const http = require('http');
const faye = require('faye');

var server = http.createServer(),
    bayeux = new faye.NodeAdapter({mount: '/faye', timeout: 45});

bayeux.attach(server);
server.listen(8000);
console.log('server is listen!')

var sclient=new faye.Client('http://localhost:8000/faye');
sclient.subscribe('/auth',authMessage);
function authMessage(msg){
    if(msg.sent == 'server')return;
    console.log('auth message has been sent',msg);
    
    let authed = data.hasOwnProperty(msg.user) && data[msg.user] == msg.pass;
    
    sclient.publish('/auth',{
        sent: 'server',
        authed: authed,
    });
}


const data={
    'etc':'123',
}