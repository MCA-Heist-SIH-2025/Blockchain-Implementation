const redis = require("redis");
const Blockchain = require("./blockchain");
// const blockchain = require('./blockchain');
const CHANNEL = {
    BLOCKCHAIN: 'BLOCKCHAIN'
};

class PubSub {
    constructor({ blockchain }) {
        this.blockchain = blockchain;
        this.publisher = null;
        this.subscriber = null;

        this.init();
    }

    async init() {
        this.publisher = redis.createClient();
        this.subscriber = redis.createClient();

        // Handle errors
        this.publisher.on("error", (err) => console.error("Publisher error:", err));
        this.subscriber.on("error", (err) => console.error("Subscriber error:", err));

        // Connect both clients
        await this.publisher.connect();
        await this.subscriber.connect();

        // Subscribe and listen for messages
        await this.subscriber.subscribe(CHANNEL.BLOCKCHAIN, async (message) => {
            console.log(`Received message on ${CHANNEL.BLOCKCHAIN}: ${message}`);
            const parsedMessage = JSON.parse(message);
            // console.log(parsedMessage);
            await this.blockchain.replaceChain(parsedMessage);
        });

        console.log("Connected to Redis and subscribed to channel.");
    }

    async publish(channel, message) {
        if (!this.publisher) {
            console.error("Publisher not initialized yet.");
            return;
        }
        await this.publisher.publish(channel, message);
    }

    async broadCast() {
        await this.publish(CHANNEL.BLOCKCHAIN, JSON.stringify(this.blockchain.chain));
    }
}

// Usage
// (async () => {

//     const blockchain = new Blockchain();

//     const pubsub = new PubSub({ blockchain });

//     // Wait for Redis to connect before publishing
//     setTimeout(async () => {
//         pubsub.broadCast()
//         //await pubsub.publish(CHANNEL.BLOCKCHAIN, 'Hello, World !!!');
//     }, 1000); // Delay to ensure connection is established
// })();

module.exports = PubSub;

