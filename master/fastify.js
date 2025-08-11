const { web3 } = require("@project-serum/anchor");
const botUsersModel = require("../models/botusers.model.js");
const orders_model = require("../models/orders.model.js");
const wallets_model = require('../models/wallets.model');
const { USDC, USDT, WrapSol, WEther, WBTC } = require("../config/index");
module.exports = async () => {
  const fastify = require("fastify")();
  const chalk = require('chalk');
  const bot = require("./botbackend")
  const mongoose = require("./mongoose")
  const axios = require("axios")
  const web3Lib = require("../lib/lib.web3.js");
  fastify.register(require('@fastify/redis'), {
    host: '127.0.0.1',
    port: 6379,
    password: "",
    family: 4
  })

  const getPrice = async () => {
    try {
      const EthPrice = await axios.get("https://perps-api.jup.ag/v1/market-stats?mint=7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs")
      const BTCPrice = await axios.get("https://perps-api.jup.ag/v1/market-stats?mint=3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh")
      const SolPrice = await axios.get("https://perps-api.jup.ag/v1/market-stats?mint=So11111111111111111111111111111111111111112")
      const ethPrice = EthPrice.data.price
      const btcPrice = BTCPrice.data.price
      const solPrice = SolPrice.data.price
      await fastify.redis.set("EthPrice", EthPrice.data.price)
      await fastify.redis.set("BTCPrice", BTCPrice.data.price)
      await fastify.redis.set("SolPrice", SolPrice.data.price)

      console.log("Prices updated: ", EthPrice.data.price, BTCPrice.data.price, SolPrice.data.price);

      const orders = await web3Lib.getOpenOrders();
      if (orders == false) return 0
      const wallets = await wallets_model.find({});
      const wallet = wallets[0];
      let combinedProfitLoss = 0
      let totalDeposite = 0

      orders.forEach(async (order) => {
        const tokenName = order.token;
        const targetToken = tokenName === "bitcoin" ? WBTC :
          tokenName === "ethereum" ? WEther :
            tokenName === "solana" ? WrapSol : "null";
        console.log("Target token => ", targetToken)
        const tokenPrice = tokenName === "bitcoin" ? btcPrice :
          tokenName === "ethereum" ? ethPrice :
            tokenName === "solana" ? solPrice : "null";

        const profit = web3Lib.calculateProfitLoss(
          {
            entryPrice: order.entryPrice,
            markPrice: tokenPrice,
            position: order.position == "long_position" ? "long" : order.position == "short_position" ? "short" : "",
            deposite: order.deposite,
            tokenAmount: order.tokenAmount
          })
        console.log(`${order.position} ${profit.toFixed(2)}\n`)
        combinedProfitLoss += profit
        if (order.position === "long_position")
          totalDeposite += Number(order.deposite)
        else if (order.position === "short_position")
          totalDeposite += Number(order.tokenAmount)
      })

      console.log("=========================\n")
      const combinedProfitLoss_Rate = combinedProfitLoss * 100 / totalDeposite
      console.log("total deposite => ", totalDeposite)
      console.log("total profit => $", combinedProfitLoss)
      console.log("total profit rate => ", combinedProfitLoss_Rate, "%")


      if (combinedProfitLoss_Rate > 0.5) {
        orders.forEach(async (order) => {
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
          const markPrice = tokenPrice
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
          const pnl = web3Lib.calculateProfitLoss({
            entryPrice: order.entryPrice,
            markPrice: markPrice,
            position: order.position == "long_position" ? "long" : order.position == "short_position" ? "short" : "",
            deposite: order.deposite,
            tokenAmount: order.tokenAmount
          })
          const text = `Order closed successfully!\n\n
          Token: ${tokenName}\n 
          Profit: $ ${pnl.toFixed(2)} ${combinedProfitLoss_Rate > 0 ? "🟢" : "🔴"}\n
          Transaction ID: ${order._id}`;

          await orders_model.updateOne(
            { _id: order._id },
            { $set: { isClosed: true, endPrice: tokenPrice } }
          );
          bot.sendMessage(chatId, text);
        });
      }

    } catch (err) {
      console.log("there is error in ", err)
    }
  }

  setInterval(getPrice, 1000 * 5); // Update prices every 5 minutes

  try {
    await mongoose()
    console.log(chalk.green('✔') + " Bot Backend is Running")
  } catch (error) {
    console.error('>> ERROR: Bot Backend error >> ', error.response?.data || error.message);
  }
  return fastify
}


