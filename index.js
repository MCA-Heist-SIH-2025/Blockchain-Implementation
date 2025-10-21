const express = require('express')
const Blockchain = require('./blockchain')
const bodyParser = require('body-parser');
const PubSub = require('./publishsubscribe');
const request = require('request');

const app = express()
app.use(bodyParser.json());

const DEFAULT_PORT = 3000;

const ROOT_NODE_ADDRESS = `http://localhost:${DEFAULT_PORT}`;

const syncChain =() => {
    request({
        'uri' : `${ROOT_NODE_ADDRESS}/api/blocks`
    },(error, response, body) => {
        if(!error && response.statusCode === 200){
            const rootChain = JSON.parse(body);
            console.log('\nreplacing the chain with chain: ',rootChain);
            blockchain.replaceChain(rootChain);
        }
    });
}

const blockchain = new Blockchain();
const pubsub = new PubSub({blockchain});
setTimeout(async () => {
    pubsub.broadCast()
    //await pubsub.publish(CHANNEL.BLOCKCHAIN, 'Hello, World !!!');
}, 1000); // Delay to ensure connection is established

app.get('/api/blocks', (req, res) => {
    res.json(blockchain.chain);
})

app.post('/api/mine', (req, res) => {
    const { data } = req.body;
    blockchain.addBlock({ data });
    pubsub.broadCast();
    console.log('\n\nBlockchain is:\n', blockchain);
    res.redirect('/api/blocks');
});


let PEER_PORT;

if(process.env.GENERATE_PEER_PORT === "true"){
    PEER_PORT = DEFAULT_PORT + Math.ceil(Math.random() * 1000);
}

const PORT = PEER_PORT || DEFAULT_PORT;

app.listen(PORT, () => {
    console.log(`App listening at PORT : ${PORT}`);
    syncChain();
})