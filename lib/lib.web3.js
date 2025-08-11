const {
  Connection,
  PublicKey,
  Keypair,
  Transaction,
  ComputeBudgetProgram,
  LAMPORTS_PER_SOL,
  VersionedTransaction
} = require('@solana/web3.js');
const { getAccount, getMint, getAssociatedTokenAddress } = require('@solana/spl-token');
const { Wallet } = require("@project-serum/anchor");
const bs58 = require('bs58');
const config = require("../config/index")
const axios = require("axios")
const orders_model = require('../models/orders.model');

exports.connection = async () => {
  const newConnection = new Connection(config.RPC_URL, 'confirmed');
  return newConnection
}

exports.getTokenBalance = async (walletAddress, tokenAddress) => {
  const connection = await this.connection();
  const walletPublicKey = new PublicKey(walletAddress);
  const mintAddress = new PublicKey(tokenAddress);

  try {
    const ata = await getAssociatedTokenAddress(mintAddress, walletPublicKey);
    const accountInfo = await getAccount(connection, ata);
    const mintInfo = await getMint(connection, mintAddress);

    const balance = Number(accountInfo.amount) / Math.pow(10, mintInfo.decimals);
    return balance

  } catch (error) {
    console.log("token is not exist or not associated with wallet");
    return 0;
  }

}

exports.getTotalAssets = async (walletAddress) => {
  const connection = new Connection(config.RPC_URL, 'confirme');
  const result = {
    WBTC: await this.getTokenBalance(walletAddress, config.WBTC),
    WEther: await this.getTokenBalance(walletAddress, config.WEther),
    USDT: await this.getTokenBalance(walletAddress, config.USDT),
    USDC: await this.getTokenBalance(walletAddress, config.USDC),
    WrapSol: await this.getTokenBalance(walletAddress, config.WrapSol),
    Sol: Number(await connection.getBalance(new PublicKey(walletAddress))) / 1e9
  }

  console.log("result => ", result)
  return result
}

exports.loadwallet = async (PRIVATEKEY) => {
  const privateKey = PRIVATEKEY;
  if (!privateKey) {
    throw new Error('PRIVATE_KEY environment variable is not set');
  }
  const decodedKey = bs58.default.decode(privateKey);
  const keypair = Keypair.fromSecretKey(decodedKey);

  if (!keypair) {
    throw new Error('Failed to create Keypair from the provided private key');
  }

  const wallet = new Wallet(keypair);
  // Add the keypair to the wallet instance
  wallet.keypair = keypair;

  return wallet;
};

exports.createTransaction = () => {
  const transaction = new Transaction();
  transaction.add(
    ComputeBudgetProgram.setComputeUnitLimit({
      units: 200000
    })
  );
  return transaction;
}

exports.getResponse = async (
  tokenA,
  tokenB,
  amount,
  slippageBps,
  anchorWallet
) => {
  const response = await axios.get(
    `https://quote-api.jup.ag/v6/quote?inputMint=${tokenA}&outputMint=${tokenB}&amount=${amount}&slippageBps=${slippageBps}`
  );
  const quoteResponse = response.data;
  const swapResponse = await axios.post(`https://quote-api.jup.ag/v6/swap`, {
    quoteResponse,
    userPublicKey: anchorWallet.publicKey.toString(),
    wrapAndUnwrapSol: true,
    dynamicComputeUnitLimit: true, // allow dynamic compute limit instead of max 1,400,000
    prioritizationFeeLamports: 200000, // or custom lamports: 1000
  });
  return swapResponse.data;
};

exports.executeTransaction = async (
  connection,
  swapTransaction,
  anchorWallet,
) => {
  try {
    if (!anchorWallet || !anchorWallet.keypair) {
      throw new Error('Invalid anchorWallet: keypair is undefined');
    }

    const swapTransactionBuf = Buffer.from(swapTransaction, "base64");
    const latestBlockHash = await connection.getLatestBlockhash();
    const transaction = VersionedTransaction.deserialize(swapTransactionBuf);

    transaction.sign([anchorWallet.keypair]);

    // Execute the transaction
    const rawTransaction = transaction.serialize();
    const txid = await connection.sendRawTransaction(rawTransaction, {
      skipPreflight: false,
      maxRetries: 5,
    });

    const signature = await connection.confirmTransaction({
      blockhash: latestBlockHash.blockhash,
      lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
      signature: txid,
    });

    return {
      confirm: true,
      signature: txid,
    };
  } catch (error) {
    console.log("Transaction error:", error);
    console.log("Transaction reconfirm after 10s!");
    await new Promise((resolve) => setTimeout(resolve, 10000));
    return {
      confirm: false,
      signature: "",
    };
  }
}

exports.getDecimal = async (tokenAddress) => {
  const connection = await this.connection();
  const mintAddress = new PublicKey(tokenAddress);
  try {
    const mintInfo = await getMint(connection, mintAddress);
    return mintInfo.decimals;
  } catch (error) {
    console.error("Error fetching token decimals:", error);
    return 0; // Return 0 or handle the error as needed
  }
}


exports.swapToken = async (
  privateKey,
  tokenA,
  tokenB,
  fixamount
) => {
  const anchorWallet = await this.loadwallet(privateKey);
  const connection = await this.connection();
  const decimal = await this.getDecimal(tokenA);
  let slippageBps = 50;
  const amount = Math.floor(fixamount * Math.pow(10, decimal));
  let success = false;
  console.log(`Swapping ${amount} of ${tokenA} for ${tokenB}...`);
  // Get Route for swap
  try {
    let confirm = false;
    let txid;
    const { swapTransaction } = await this.getResponse(
      tokenA,
      tokenB,
      amount,
      slippageBps,
      anchorWallet
    );
    // deserialize the transaction
    const result = await this.executeTransaction(
      connection,
      swapTransaction,
      anchorWallet
    );
    // console.log("result", result);
    confirm = result.confirm;
    txid = result.signature;
    success == true;
    console.log(`https://solscan.io/tx/${txid}`);

    return txid
  } catch (error) {
    console.log("error", error);
    console.log("Retry");
    process.exit(1);
  }
}


exports.getOpenOrders = async () => {
  const orders = await orders_model.find({ isClosed: false });
  let text = "";
  if (orders.length > 0) {
    return orders
  } else {
    return false
  }
}



exports.checkSwapAmounts = async (txSignature, pubKey, tokenA, tokenB) => {
  const connection = new Connection(`${config.RPC_URL}`, 'confirmed');

  const tx = await connection.getParsedTransaction(txSignature, { maxSupportedTransactionVersion: 0 });
  if (!tx || !tx.meta) {
    console.log("Transaction not found or not parsed.");
    return;
  }

  const preTokenBalances = tx.meta.preTokenBalances || [];
  const postTokenBalances = tx.meta.postTokenBalances || [];
  let tokenA_Value = 0
  let tokenB_Value = 0
  for (let i = 0; i < preTokenBalances.length; i++)
    for (let j = 0; j < postTokenBalances.length; j++) {
      if (preTokenBalances[i].accountIndex === postTokenBalances[j].accountIndex) {
        const mint = preTokenBalances[i].mint;
        const value = preTokenBalances[i].uiTokenAmount.uiAmount - postTokenBalances[j].uiTokenAmount.uiAmount;
        if (mint === tokenA) {
          tokenA_Value = Math.abs(value);
        } else if (mint === tokenB) {
          tokenB_Value = Math.abs(value);
        }
      }
    }

  return {
    tokenA: tokenA_Value,
    tokenB: tokenB_Value
  }
  // For most swaps, index 0 is the sender, 1 is the receiver.
}


exports.calculateProfitLoss = ({ entryPrice, markPrice, position, deposite, tokenAmount }) => {
  let pnl
  if (position === "long") {
    pnl = (markPrice - entryPrice) * tokenAmount
  } else if (position === "short") {
    pnl = (entryPrice - markPrice) * deposite
  }
  return pnl
}