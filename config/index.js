require('dotenv').config();

module.exports = {
  PORT: process.env.PORT,
  PRIVATEKEY: process.env.PRIVATE_KEY,
  TOKEN: process.env.TOKEN,
  DATABASE_URL: process.env.DATABASE_URL,
  // DATABASE_URL: "mongodb+srv://touchsky000111:CL298rXJ5EamdHnT@cluster0.rgio0wc.mongodb.net/",
  // TOKEN:"7662256264:AAGS6pmsw0hdQtxWu_13ADpVD6d-5xAOde8",
  RPC_URL: process.env.RPC_URL,
  WrapSol: "So11111111111111111111111111111111111111112",
  WBTC: "3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh",
  WEther: "7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs",
  USDT: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
  USDC: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  amount: 100,
}