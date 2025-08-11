const solanaWeb3 = require('@solana/web3.js');
const wallets_model = require('../models/wallets.model');
const orders_model = require('../models/orders.model');
const botUsersModel = require('../models/botusers.model');
const redis = require("../master/redis");
const web3Lib = require("../lib/lib.web3");
const { WEther, WBTC, USDC,WrapSol } = require('../config');
const config = require("../config/index");
exports.query_position = async (bot, callbackQuery) => {
  const chatId = callbackQuery.message.chat.id;
  const text = "Plz, Select Position"
  const options = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "🟢 Long Position 📈", callback_data: "long_position" }
        ],
        [
          { text: "🔴 Short Position 📉", callback_data: "short_position" }
        ],
      ]
    },
    parse_mode: "Markdown"
  };

  bot.sendMessage(chatId, text, options);
}

exports.query_tp_sl = async (bot, callbackQuery) => {
  const chatId = callbackQuery.message.chat.id;
  const text = "Please set your Take Profit and Stop Loss values.";
  const options = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "🟢 Set Take_Profit", callback_data: "set_tp" },
          // { text: "🔴 Set Stop_Loss", callback_data: "set_sl" }
        ],
      ]
    },
    parse_mode: "Markdown"
  };

  bot.sendMessage(chatId, text, options);
}

exports.query_set_tp = async (bot, callbackQuery) => {
  const chatId = callbackQuery.message.chat.id;
  const text = "Please set your Take Profit and Stop Loss values.";
  const options = {
    reply_markup: {
      inline_keyboard: [
        [{ text: "[ +0.5 % ]", callback_data: "tp_0_5" }],
        [{ text: "[ +0.75 % ]", callback_data: "tp_0_75" }],
        [{ text: "[ +1 % ]", callback_data: "tp_1" }],
        [{ text: "[ +1.25 % ]", callback_data: "tp_1_25" }],
        [{ text: "[ +1.5 % ]", callback_data: "tp_1_5" }],
        [{ text: "[ +1.75 % ]", callback_data: "tp_1_75" }],
        [{ text: "[ +2 % ]", callback_data: "tp_2" },],
        [{ text: "[ Skip ]", callback_data: "tp_skip" },]
      ]
    },
    parse_mode: "Markdown"
  };

  bot.sendMessage(chatId, text, options);

}

exports.query_set_sl = async (bot, callbackQuery) => {
  const chatId = callbackQuery.message.chat.id;
  const text = "Please set your Take Profit and Stop Loss values.";
  const options = {
    reply_markup: {
      inline_keyboard: [
        [{ text: "[ -0.5 % ]", callback_data: "sl_0_5" }],
        [{ text: "[ -0.75 % ]", callback_data: "sl_0_75" }],
        [{ text: "[ -1 % ]", callback_data: "sl_1" }],
        [{ text: "[ -1.25 % ]", callback_data: "sl_1_25" }],
        [{ text: "[ -1.5 % ]", callback_data: "sl_1_5" }],
        [{ text: "[ -1.75 % ]", callback_data: "sl_1_75" }],
        [{ text: "[ -2 % ]", callback_data: "sl_2" },],
        [{ text: "[ Skip ]", callback_data: "sl_skip" },]
      ]
    },
    parse_mode: "Markdown"
  };

  bot.sendMessage(chatId, text, options);
}


exports.create_wallet = async () => {
  const keypair = solanaWeb3.Keypair.generate();
  const publicKey = keypair.publicKey.toBase58();
  const secretKey = Buffer.from(keypair.secretKey).toString('base64');
  const new_wallet = new wallets_model({
    publicKey: publicKey,
    secretKey: secretKey
  })
  await new_wallet.save()
    .then(() => {
      console.log("Wallet created successfully!");
    })
    .catch((error) => {
      console.error("Error creating wallet:", error);
    })
  return publicKey
}

exports.query_wallet = async (bot, callbackQuery) => {
  const data = callbackQuery.data;
  const chatId = callbackQuery.message.chat.id;
  let text = "Please select an option:";
  if (data === "create_wallet") {
    const pubKey = await this.create_wallet()
    text = "Your Wallet PubKey is " + pubKey + "\n\n"
  } else if (data === "import_wallet") {
    text = "Please input your wallet PrivateKey";
  } else if (data == "view_wallet") {
    const wallets = await wallets_model.find({});
    if (wallets.length > 0) {
      text = "Your Wallets:\n";
      wallets.forEach(wallet => {
        text += `PubKey: ${wallet.publicKey}\n`;
      });
    } else {
      text = "No wallets found.";
    }
  }
  else if (data == "view_wallet_privatekey") {
    const wallets = await wallets_model.find({});
    if (wallets.length > 0) {
      await redis.set("context", "view_wallet_privatekey");
      text = "Please input your wallet PublicKey to view PrivateKey" + "\n\n" + "Private Key will be showed for only 1 minute";

    } else {
      text = "No wallets found.";
    }
  }
  bot.sendMessage(chatId, text);
}


exports.query_funds_management = async (bot, callbackQuery) => {
  const data = callbackQuery.data;
  if (data === "deposite") {
    const chatId = callbackQuery.message.chat.id;
    const text = "Please input your amount to deposit";
    bot.sendMessage(chatId, text);
  }

  if (data === "withdraw") {
    const chatId = callbackQuery.message.chat.id;
    const text = "Please input your amount to withdraw";
    bot.sendMessage(chatId, text);
  }

  if (data === "view_assets") {
    const chatId = callbackQuery.message.chat.id;
    const text = "Please wait, we are fetching your assets...";
    bot.sendMessage(chatId, text);
    // Here you would typically fetch the user's assets from a database or API
    // For now, we will just send a placeholder message
    const wallets = await wallets_model.find({});
    const BTCPrice = await redis.get("BTCPrice");
    const EthPrice = await redis.get("EthPrice");
    const SolPrice = await redis.get("SolPrice");

    if (wallets.length > 0) {
      let text = "";
      await wallets.forEach(async wallet => {
        const asset = await web3Lib.getTotalAssets(wallet.publicKey);
        text += `💼 Wallet: \n ${wallet.publicKey}\n\n`;
        text += `Total Assets: \n\n`;
        text += `🟠 BTC: ${asset.WBTC},  $${(Number(asset.WBTC) * Number(BTCPrice)).toFixed(2)} \n`;
        text += `💎 Ether: ${asset.WEther},  $${(Number(asset.WEther) * Number(EthPrice)).toFixed(2)} \n`;
        text += `🟩 Sol: ${asset.Sol},  $${(Number(asset.Sol) * Number(SolPrice)).toFixed(2)} \n`;
        text += `🟦 USDC: ${asset.USDC.toFixed(2)},  $${(Number(asset.USDC) * 1).toFixed(2)} \n`;
        text += `🟩 USDT: ${asset.USDT.toFixed(2)},  $${(Number(asset.USDT) * 1).toFixed(2)} \n`;
        text += "----------------------------------\n";
        text += `Total Price: $${(
          Number(asset.WBTC) * Number(BTCPrice) +
          Number(asset.WEther) * Number(EthPrice) +
          Number(asset.Sol) * Number(SolPrice) +
          Number(asset.WrapSol) * Number(SolPrice) +
          Number(asset.USDT) * 1 +
          Number(asset.USDC) * 1
        ).toFixed(2)
          } \n`;
        bot.sendMessage(chatId, text, { parse_mode: "Markdown" })
      });
    } else {
      text = "No wallets found.";
    }
  }
}

exports.save_order = async ({ position, token, tp, sl, deposite, tokenAmount, entryPrice }) => {

  const newOrder = new orders_model({
    position: position,
    token: token,
    tp: tp,
    sl: sl,
    entryPrice: entryPrice,
    deposite: deposite,
    tokenAmount: tokenAmount,
  });
  await newOrder.save()
}


exports.query_position_management = async (bot, callbackQuery) => {
  const data = callbackQuery.data;
  const chatId = callbackQuery.message.chat.id;

  if (data === "close_all_position") {
    const text = "Are you sure you want to close all positions?";
    const options = {
      reply_markup: {
        inline_keyboard: [
          [
            { text: "✅ Confirm", callback_data: "confirm_close" },
            { text: "❌ Cancel", callback_data: "cancel_close" },
          ],
        ]
      },
      parse_mode: "Markdown"
    };
    bot.sendMessage(chatId, text, options);
  }

  if (data === "view_all_position") {
    const orders = await orders_model.find({ isClosed: false });
    let text = "";
    const BTCPrice = await redis.get("BTCPrice");
    const EthPrice = await redis.get("EthPrice");
    const SolPrice = await redis.get("SolPrice");

    text += "━━━━━━━━━━━━━━━ \n"
    text += "🚀 *OPEN TRADE ALERT* 🚀 \n"
    text += "━━━━━━━━━━━━━━━ \n\n\n"
    if (orders.length > 0) {
      let total = 0
      let total_staking = 0
      orders.forEach(order => {
        const markPrice = order.token === "solana" ? SolPrice : order.token === "bitcoin" ? BTCPrice : order.token === "ethereum" ? EthPrice : 0
        const pnl = web3Lib.calculateProfitLoss({
          entryPrice: order.entryPrice,
          markPrice: markPrice,
          position: order.position == "long_position" ? "long" : order.position == "short_position" ? "short" : "",
          deposite: order.deposite,
          tokenAmount: order.tokenAmount
        })

        const staking_deposite = order.position == "long_position" ? order.deposite : order.position == "short_position" ? order.tokenAmount : 0
        text += `📌 Position:  ${order.position == "long_position" ? "📈 Long" : " 📉Short"}\n\n`;
        text += `🪙 Token:  ${order.token === "solana" ? "SOL/USDC" : order.token === "bitcoin" ? "BTC/USDC" : order.token === "ethereum" ? "ETH/USDC" : ""}\n\n`;
        text += `🎯 Take Profit:  ${order.tp === "10000.0" ? "Not set" : `${order.tp}`}\n\n`;
        text += `🛡️ Stop Loss:  ${order.sl === "10000.0" ? "Not set" : `${order.sl}`}\n\n`;
        text += `💰 Entry Price:  $${Number(order.entryPrice).toFixed(2)} \n\n`
        text += `📊 Mark Price:  $${Number(markPrice).toFixed(2)}\n\n`
        text += `🟢 Status:  ${order.isClosed ? 'Closed' : 'Open'}\n\n`;
        text += `Profit/Loss:  ${pnl > 0 ? "+" : "-"} $${Math.abs(pnl.toFixed(2))} ${pnl > 0 ? "✅" : "🔻"} (${pnl > 0 ? "+" : "-"} ${Number(Math.abs(pnl.toFixed(2)) * 100 / staking_deposite).toFixed(2)} %) \n\n`
        text += "============================\n\n"

        total += pnl
        if(order.position == "long_position")
          total_staking += Number(order.deposite)
        else if (order.position == "short_position")
          total_staking += Number(order.tokenAmount)
      });
      console.log("Total => ", total)
      console.log("Total Staking =>", total_staking)
      text += `Total Profit/Loss: $ ${total>=0? "+":"-"} ${Math.abs(total.toFixed(4))} ${total > 0 ? "✅" : "🔻"} ${Number(total * 100/total_staking).toFixed(2)}%`
    } else {
      text = "No open positions found.";
    }
    bot.sendMessage(chatId, text);
  }

  if (data === "confirm_close") {

    const btcPrice = await redis.get("BTCPrice");
    const ethPrice = await redis.get("EthPrice");
    const solPrice = await redis.get("SolPrice");

    const orders = await web3Lib.getOpenOrders();
    console.log("orders => ", orders)
    if (orders == false) {
      bot.sendMessage(chatId, "There is no opened position to close.");
      return 0
    }

    const wallets = await wallets_model.find({});
    const wallet = wallets[0];

    let total_profit = 0

    try {
      await orders.forEach(async (order) => {
        // check profit is more 1%
        if (order.isClosed !== false) return;

        // Here you would implement the logic to close the order
        const tokenName = order.token;
        const targetToken = tokenName === "bitcoin" ? WBTC :
          tokenName === "ethereum" ? WEther :
            tokenName === "solana" ? WrapSol : "null";

        console.log("Target token => ", targetToken)

        const tokenPrice = tokenName === "bitcoin" ? btcPrice :
          tokenName === "ethereum" ? ethPrice :
            tokenName === "solana" ? solPrice : "null";

        console.log("Closing order => ", order)

        let tokenAmount
        let tokenA, tokenB

        tokenAmount = Number(order.tokenAmount)
        if (order.position == "long_position") {
          tokenA = targetToken
          tokenB = USDC
        } else if (order.position == "short_position") {
          tokenA = USDC
          tokenB = targetToken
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

        console.log("transaction => ", tx)

        const user = await botUsersModel.find({});
        console.log("user => ", user[0])
        const chatId = user[0].userId;

        const profit = web3Lib.calculateProfitLoss(
          {
            entryPrice: order.entryPrice,
            markPrice: tokenPrice,
            position: order.position == "long_position" ? "long" : order.position == "short_position" ? "short" : "",
            deposite: order.deposite,
            tokenAmount: order.tokenAmount
          })

        total_profit = total_profit + profit
        await orders_model.updateOne(
          { _id: order._id },
          { $set: { isClosed: true, endPrice: tokenPrice } }
        );

        console.log("closed >>>>> ", total_profit)
      });
    } catch (err) {
      console.log("err => ", err)
    }

    let text = "All position closed successfully\n\n"
    text += `Total Profit: $${total_profit.toFixed(2)} ${total_profit > 0 ? "✅" : "🔻"}`
    bot.sendMessage(chatId, text);
  }
}