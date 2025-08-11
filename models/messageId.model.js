const mongoose = require("mongoose");

const messageId = new mongoose.Schema({
  messageId: {
    type: String,
    required: false,
  },
})

module.exports = mongoose.model("MessageId", messageId)