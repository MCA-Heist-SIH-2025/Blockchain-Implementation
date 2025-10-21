const Block = require('./block');
const { cryptoHash } = require('./crypto-hash');

class Blockchain {
    constructor() {
        this.chain = [Block.genesis()]
    }

    addBlock({ data }) {
        const newBlock = Block.mineBlock({
            prevBlock: this.chain[this.chain.length - 1],
            data: data
        });

        // console.log("in addBlock, prevBlock: ",newBlock);

        this.chain.push(newBlock);
        // console.log("\n\nnew chain: ",this.chain);
    }

    static isChainValid(chain) {
        // console.log('\n\nin isChainValid, coming chain: ', chain[0].prevHash);
        // console.log('\n\ncomparing chain: ', Block.genesis().prevHash);
        // if(JSON.stringify(chain[0]) !== JSON.stringify(Block.genesis())){
        if (chain[0].prevHash !== Block.genesis().prevHash) {
            // console.log("\n\nchain[0] address: ",JSON.stringify(chain[0]));
            // console.log("\n\nBlock.genesis() address: ",JSON.stringify(Block.genesis()));
            console.log("false in Genesis");
            return false;
        }
        for (let g = 1; g < chain.length; g++) {
            const { timestamp, prevHash, hash, data, nonce, difficulty } = chain[g];
            const realLastHash = chain[g - 1].hash;
            const lastDifficulty = chain[g - 1].difficulty;

            if (realLastHash !== prevHash) {
                console.log("false in previous Hash");
                return false;
            }

            const validatedHash = cryptoHash(timestamp, prevHash, data, nonce, difficulty);
            if (hash !== validatedHash) {
                console.log("false in current Hash");
                return false;
            }

            if (Math.abs(lastDifficulty - difficulty) > 1) {
                return false;
            }
        }
        return true;
    }

    replaceChain(chain) {
        // console.log('\n\nthis.blockchain: ', this.chain);
        // console.log('\n\ncomming blockchain: ', chain);
        if (this.chain.length >= chain.length) {
            console.error("incoming chain length is smaller than existing");
            return this.chain;
        } if (!Blockchain.isChainValid(chain)) {
            console.error("incoming chain invalid");
            return this.chain;
        }
        this.chain = chain;
        // console.log('\n\nafter replacement, chain: ', this.chain);
        return this.chain;
    }
}

// const bc1 = new Blockchain();
// bc1.addBlock({ data : "Block1" });
// bc1.addBlock({ data : "Block2" });
// bc1.addBlock({ data : "Block3" });

// console.log('\n\nblockchain: ',bc1);


// console.log('Blockchain1 validity: ',Blockchain.isChainValid(bc1.chain));

// const bc2 = new Blockchain();
// bc2.addBlock({ data : "Khushi" });
// bc2.addBlock({ data : "Gangesh" });

// console.log('\n\nblockchain: ',bc2);

// console.log('Blockchain1 validity: ',Blockchain.isChainValid(bc2.chain));

// bc1.replaceChain(bc2);

// const new_BC = bc1.replaceChain(bc2);
// console.log('\n\nreplaced chain:\n',new_BC);

// console.log('\nBlockchain after replacement: ',bc1.replaceChain(bc2));

module.exports = Blockchain;

