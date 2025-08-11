const solanaWeb3 = require('@solana/web3.js');
const { Keypair, PublicKey } = require('@solana/web3.js');
const bs58 = require('bs58');
const wallets_model = require('../models/wallets.model');
const redis = require("../master/redis")
exports.isValidSolanaPrivateKey = async (key) => {
    try {
        console.log("privateKey =", key);

        // Try base58 decode first
        let decoded;
        try {
            decoded = bs58.default ? bs58.default.decode(key) : bs58.decode(key);
        } catch (err) {
            // Fallback to base64
            decoded = Buffer.from(key, 'base64');
        }

        const keypair = Keypair.fromSecretKey(decoded);
        console.log('✅ Valid private key!');
        console.log('Your public key (address):', keypair.publicKey.toBase58());
        return true;
    } catch (e) {
        console.log("eer => ", e);
        return false;
    }
};


exports.isValidSolanaPubkey = (address) => {
    try {
        const key = new PublicKey(address);
        // Checks format and length
        // To check if it's a wallet-type (not a PDA), add:
        // return PublicKey.isOnCurve(key.toBytes());
        return true;
    } catch {
        return false;
    }
}


exports.import_wallet = async (bot, msg) => {
    try {

        const chatId = msg.chat.id;
        const messageId = msg.message_id;
        const userId = String(msg.from.id);
        const userName = msg.from.username;

        const isWalletUnique = await wallets_model.findOne({ secretKey: msg.text });
        if (isWalletUnique) {
            bot.sendMessage(msg.chat.id, "Wallet already exists in the database.");
            return false;
        }

        const privKey = msg.text
        const decoded = bs58.default.decode(privKey);
        const keypair = Keypair.fromSecretKey(decoded);
        const pubKey = keypair.publicKey.toBase58();
        const new_wallet = new wallets_model({
            publicKey: pubKey,
            secretKey: privKey
        });
        await new_wallet.save()

        bot.deleteMessage(chatId, messageId)
        await redis.del("context");
        if (pubKey == false) {
            bot.sendMessage(msg.chat.id, "Your Wallet PubKey is doubled or not valid. Please try again.");
        } else {
            bot.sendMessage(msg.chat.id, "Your Wallet PubKey is " + pubKey + "\n\n" + "Wallet imported successfully");
        }
        return true
    } catch (err) {
        console.log("err => ", err)
        return false
    }
}


exports.view_wallet_privatekey = async (bot, msg) => {
    const pubKey = msg.text;

    const wallet = await wallets_model.findOne({ publicKey: pubKey });
    if (wallet) {
        const sentMsg = await bot.sendMessage(msg.chat.id, "Your Wallet PrivateKey is: " + wallet.secretKey);
        console.log("setMeg + .", sentMsg)
        setTimeout(() => {
            bot.deleteMessage(msg.chat.id, sentMsg.message_id)
            redis.del("context");
        }, 60000); // 1 minute
    } else {
        bot.sendMessage(msg.chat.id, "Wallet not found. Please try again.");
    }
}