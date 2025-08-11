const mongoose = require("mongoose");

const botUsersSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: false,
    },
    position: {
        type: String,
        required: true
    },
    token: {
        type: String,
        required: true
    },
    tp: {
        type: String,
        required: false
    },
    sl: {
        type: String,
        required: false
    },
    deposite: {
        type: String,
        required: false
    },
    tokenAmount: {
        type: String,
        required: false
    },
    entryPrice: {
        type: String,
        required: false
    },
    endPrice: {
        type: String,
        required: false
    },
    isClosed: {
        type: Boolean,
        default: false
    },
})

module.exports = mongoose.model("Order", botUsersSchema)