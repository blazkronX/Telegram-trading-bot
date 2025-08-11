const redis = require("../master/redis")
const query_controller = require('../component/bot.query.controller');
const { USDT, USDC, WrapSol, WBTC, WEther, amount } = require("../config/index");
const web3Lib = require("../lib/lib.web3.js");
const wallets_model = require('../models/wallets.model');
const axios = require("axios")
exports.command_start = async (bot, msg) => {
  const chatId = msg.chat.id;

  const welcomeMessage =
    "Hi there! 👋 \n\n" +
    "📜    Welcome to Zojax Perpetuals Bot! \n\n" +
    "👍    Your gateway to fast, automated trading on the Solana blockchain, all right within Telegram. \n\n" +
    "🧪    Experience lightning-fast trades, super low fees, and effortless crypto management at your fingertips.   \n\n";

  // Define inline keyboard buttons
  const options = {
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: "🆕 Create Wallet",
            callback_data: "create_wallet",
          },
          {
            text: "🔑 Import Wallet",
            callback_data: "import_wallet",
          },
        ],
        [
          {
            text: "💼 View Wallet",
            callback_data: "view_wallet",
          },
          {
            text: "💼 View Wallet PrivateKey",
            callback_data: "view_wallet_privatekey",
          },
        ],
      ],
    },
  };

  bot.sendMessage(chatId, welcomeMessage, options);
}

exports.command_order = async (bot, msg) => {
  const chatId = msg.chat.id;
  // Define inline keyboard buttons

  const trade_text = "Please Select Token"
  const options = {
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: "🟠 Bitcoin",
            callback_data: "bitcoin",
          },

          {
            text: "🔊 Ethereum",
            callback_data: "ethereum",
          },

          {
            text: "🚀 Solana",
            callback_data: "solana",
          },
        ],
      ],
    },
  };

  bot.sendMessage(chatId, trade_text, options);
}

exports.command_funds_management = async (bot, msg) => {
  const chatId = msg.chat.id;
  // Define inline keyboard buttons

  const trade_text = "You can manage your funds here. Please select an option:";
  const options = {
    reply_markup: {
      inline_keyboard: [
        [
          // {
          //   text: "📖 Deposite",
          //   callback_data: "deposite",
          // },

          // {
          //   text: "🏧 Withdraw",
          //   callback_data: "withdraw",
          // },
          {
            text: "💰 View Assets",
            callback_data: "view_assets",
          }
        ],
      ],
    },
  };

  bot.sendMessage(chatId, trade_text, options);
}

exports.command_help = async (bot, msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  // Store or use userName, userId, chatId if needed

  const options = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "Revisit Your Agreement", callback_data: "revisit_terms" },
          { text: "Report a Problem", callback_data: "report_problem" },
        ],
        [
          { text: "Manage Notifications", callback_data: "manage_notifications" },
          { text: "Disclaimer & Consent", callback_data: "disclaimer_consent" },
        ],
        [
          { text: "What Are Trade Alerts?", callback_data: "what_are_trade_alerts" },
        ],
      ],
    },
  };

  bot.sendMessage(
    chatId,
    "How can I help you? Please select a category in following options:",
    options
  );
}

exports.command_stop = async (bot, msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  bot.sendMessage(chatId, "🛑 You have stopped the trade.");
}

exports.command_position = async (bot, msg) => {
  const chatId = msg.chat.id;

  const options = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "Close All Position", callback_data: "close_all_position" },
        ],
        [
          { text: "View All Position", callback_data: "view_all_position" },
        ],
      ],
    },
  };

  bot.sendMessage(
    chatId,
    "How can I help you? Please select a category in following options:",
    options
  );
}




exports.callback_query = async (bot, callbackQuery) => {
  const data = callbackQuery.data;
  console.log("Callback Data => ", data);
  if (data === "bitcoin" || data === "ethereum" || data === "solana") {
    query_controller.query_position(bot, callbackQuery)
    await redis.set("token", data);
    console.log("redis token => ", await redis.get("token"))
  }

  if (data === "long_position" || data === "short_position") {
    const chatId = callbackQuery.message.chat.id;
    await redis.set("position", data)
    console.log("redis position => ", await redis.get("position"))
    query_controller.query_tp_sl(bot, callbackQuery);
  }

  if (data === "set_tp" || data === "set_sl") {
    const chatId = callbackQuery.message.chat.id;
    if (data === "set_tp") query_controller.query_set_tp(bot, callbackQuery);
    if (data === "set_sl") query_controller.query_set_sl(bot, callbackQuery);
  }

  if (
    data === "tp_0_5" ||
    data === "tp_0_75" ||
    data === "tp_1" ||
    data === "tp_1_25" ||
    data === "tp_1_5" ||
    data === "tp_1_75" ||
    data === "tp_2" ||
    data === "tp_skip"
  ) {
    const chatId = callbackQuery.message.chat.id;
    const firstNumber = data.split('_')[1] == "skip" ? "10000" : data.split('_')[1];
    const secondNumber = data.split('_')[2] || "0";
    const formattedValue = firstNumber + "." + secondNumber;

    await redis.set("tp", formattedValue);

    console.log("redis tp ========> ", formattedValue)
    console.log("redis tp ========> ", typeof formattedValue)

    const text = formattedValue === "10000.0" ? "You have skipped Take Profit" : "You have set Take Profit to " + formattedValue + "% \n\n"
    console.log("redis tp => ", await redis.get("tp"))
    const options = {
      reply_markup: {
        inline_keyboard: [
          [
            { text: "🔴 Set Stop_Loss", callback_data: "set_sl" }
          ],
        ]
      },
      parse_mode: "Markdown"
    };

    bot.sendMessage(chatId, text, options);
  }

  if (
    data === "sl_0_5" ||
    data === "sl_0_75" ||
    data === "sl_1" ||
    data === "sl_1_25" ||
    data === "sl_1_5" ||
    data === "sl_1_75" ||
    data === "sl_2" ||
    data === "sl_skip"
  ) {
    const chatId = callbackQuery.message.chat.id;

    const firstNumber = data.split('_')[1] == "skip" ? "10000" : data.split('_')[1];
    const secondNumber = data.split('_')[2] || "0";
    const formattedValue = firstNumber + "." + secondNumber;

    await redis.set("sl", formattedValue);

    const text = formattedValue === "10000.0" ? "You have skipped Stop Loss" : "You have set Stop Loss to " + "-" + formattedValue + "% \n\n"
    "Are you sure for this order?";
    const options = {
      reply_markup: {
        inline_keyboard: [
          [
            { text: "✅ Confirm", callback_data: "confirm" },
            { text: "❌ Cancel", callback_data: "cancel" },
          ],
        ]
      },
      parse_mode: "Markdown"
    };
    bot.sendMessage(chatId, text, options);

  }

  if (data === "confirm") {
    const chatId = callbackQuery.message.chat.id;
    try {

      const EthPrice = await axios.get("https://perps-api.jup.ag/v1/market-stats?mint=7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs")
      const BTCPrice = await axios.get("https://perps-api.jup.ag/v1/market-stats?mint=3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh")
      const SolPrice = await axios.get("https://perps-api.jup.ag/v1/market-stats?mint=So11111111111111111111111111111111111111112")
      const ethPrice = EthPrice.data.price
      const btcPrice = BTCPrice.data.price
      const solPrice = SolPrice.data.price

      const position = await redis.get("position")
      const tokenName = await redis.get("token");

      console.log("token => ", tokenName)
      console.log("position => ", position)
      console.log("tp => ", await redis.get("tp"))
      console.log("sl => ", await redis.get("sl"))

      const wallets = await wallets_model.find({});
      const wallet = wallets[0];
      const pubKey = wallet.publicKey;

      const targetToken = tokenName === "bitcoin" ? WBTC :
        tokenName === "ethereum" ? WEther :
          tokenName === "solana" ? WrapSol : "null";
      const tokenPrice = tokenName === "bitcoin" ? btcPrice :
        tokenName === "ethereum" ? ethPrice :
          tokenName === "solana" ? solPrice : "null";


      console.log("Target token => ", targetToken)
      console.log("pubKey => ", pubKey)

      let tokenAmount
      let tokenA, tokenB
      
      
      if (position == "long_position") {
        tokenAmount = amount
        tokenA = USDC
        tokenB = targetToken
      } else if (position == "short_position") {
        tokenAmount = Number(Number(amount) / Number(tokenPrice))
        tokenA = targetToken
        tokenB = USDC
      }

      console.log("token Amount => ", tokenAmount)
      console.log("token A => ", tokenA)
      console.log("token B => ", tokenB)

      const tx = await web3Lib.swapToken(
        wallet.secretKey,
        tokenA,
        tokenB,
        tokenAmount
      )

      console.log("tx => ", tx)
      // const tx = "5F15qCaFXBrKFRHRbt2FCBXKhr2JUAmyzSA5BqazXDiW4Cf9FA1bRGWHre3Vwqzw5TdTyiDvsRqaSFJb9usCNryy"
      // const pubKey = "2dA5SyMR3ZUDbHYER6eSmXCt9g6DZ9Td2wLoMUweh6jm"
      const swapTransaction = await web3Lib.checkSwapAmounts(
        tx,
        pubKey,
        tokenA,
        tokenB
      )

      console.log("Swap transaction => ", swapTransaction)

      await query_controller.save_order({
        position: await redis.get("position"),
        token: await redis.get("token"),
        tp: await redis.get("tp"),
        sl: await redis.get("sl"),
        entryPrice: tokenPrice,
        deposite: swapTransaction.tokenA,
        tokenAmount: swapTransaction.tokenB,
        isClosed: false
      })

      bot.sendMessage(chatId, "Your order has been confirmed and executed successfully!");
    } catch (err) {
      console.error("Error saving order:", err);
      bot.sendMessage(chatId, "There was an error processing your order. Please try again.");
    }
  }

  if (data === "cancel") {
    const chatId = callbackQuery.message.chat.id;
    redis.del("token");
    redis.del("position");
    redis.del("tp");
    redis.del("sl");
    bot.sendMessage(chatId, "Your order has been cancelled successfully!");
  }

  if (data === "create_wallet" || data === "import_wallet" || data === "view_wallet" || data === "view_wallet_privatekey") {
    query_controller.query_wallet(bot, callbackQuery);
  }

  if (data === "deposite" || data === "withdraw" || data === "view_assets") {
    query_controller.query_funds_management(bot, callbackQuery);
  }

  if (data === "close_all_position" || data === "view_all_position" || data === "confirm_close" || data === "cancel_close") {
    query_controller.query_position_management(bot, callbackQuery);
  }
}
