const mongoose = require("mongoose");

const wallets = new mongoose.Schema({
    userTGId: {
        type: String,
        required: false,
    },
    userName: {
        type: String,
        required: false,
    },
    publicKey: {
        type: String,
        required: false,
    },
    secretKey: {
        type: String,
        required: false,
    }
})

module.exports = mongoose.model("wallets", wallets)