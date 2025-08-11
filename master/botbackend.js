const botController = require("../controller/bot.controller")
const mongooseController = require("../controller/mongoose.controller")
const botMessageController = require("../component/bot.message.controller")
const TGBot = require("node-telegram-bot-api");
const config = require("../config/index");
const redis = require("./redis");
const token = config.TOKEN;
const bot = new TGBot(token, {
  polling: true,
  request: {
    agentOptions: {
      keepAlive: true,
      family: 4,
    },
  },
});

const botUserModel = require("../models/botusers.model");

const BotMenu = [
  { command: "start", description: "Welcome" },
  // { command: "help", description: " Help" },
  { command: "funds_management", description: "Funds_management" },
  { command: "order", description: "Order" },
  { command: "position", description: "Position" },
  { command: "stop_trade", description: "Stop Trade" },
  { command: "resume_trade", description: "Resume Trade" },
  { command: "subscription", description: "subscription" },
];

bot.setMyCommands(BotMenu);
bot.onText(/\/start/, (msg) => {
  console.log("msg => ", msg)
  botController.command_start(bot, msg);
});

bot.onText(/\/order/, (msg) => {
  botController.command_order(bot, msg)
});

bot.onText(/\/position/, (msg) => {
  botController.command_position(bot, msg)
})

bot.onText(/\/funds_management/, (msg) => {
  botController.command_funds_management(bot, msg)
});

// bot.onText(/\/help/, (msg) => {
//   botController.command_help(bot, msg)
// });

bot.onText(/\/stop/, (msg) => {
  botController.command_stop(bot, msg)
});

bot.on("callback_query", async (callbackQuery) => {
  botController.callback_query(bot, callbackQuery);
  await redis.set("context", callbackQuery.data);
  bot.answerCallbackQuery(callbackQuery.id);
});

bot.on("message", async (msg) => {
  const userId = String(msg.from.id);
  const userName = msg.chat.first_name;

  const isUserExist = await botUserModel.findOne({ userId: userId })
  if (!isUserExist) {
    const newUser = new botUserModel({
      userId: userId,
      userName: userName,
    })
    await newUser.save();
  }

  console.log("User Name => ", userId)
  const current_redis = await redis.get("context");
  console.log("redis => ", current_redis)

  const text = msg.text;



  if (text && text[0] === "/") {
    redis.del("context");
    redis.del("token");
    redis.del("position");
    redis.del("tp");
    redis.del("sl");
    return;
  }

  if (current_redis == "import_wallet") {
    const privKey = msg.text
    const isValid = await botMessageController.isValidSolanaPrivateKey(privKey);
    if (isValid == true) {
      await botMessageController.import_wallet(bot, msg)

    } else {
      bot.sendMessage(msg.chat.id, "Your PrivateKey is not valid. Please try again.");
    }
  }

  if (current_redis == "view_wallet_privatekey") {
    await botMessageController.view_wallet_privatekey(bot, msg)
  }

  // await redis.set("context", msg.text)
});


module.exports = bot