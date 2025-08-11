const mongoose = require("mongoose");

const botUsersSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: false,
  },
  userName: {
    type: String,
    required: false,
  },
})

module.exports = mongoose.model("BotUsers", botUsersSchema)