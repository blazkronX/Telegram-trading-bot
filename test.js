const axios = require("axios")
const {
    Connection,
    PublicKey,
    Keypair,
    Transaction,
    ComputeBudgetProgram,
    LAMPORTS_PER_SOL,
    VersionedTransaction,
} = require('@solana/web3.js');
const { getAccount, getMint, getAssociatedTokenAddress } = require('@solana/spl-token');
const { checkSwapAmounts } = require("./lib/lib.web3");


async function main() {
    const price = await axios.get("https://perps-api.jup.ag/v1/market-stats?mint=11111111111111111111111111111111111111112")
    console.log(price.data)
}


// exports.connection = async () => {
//     const newConnection = new Connection(`https://mainnet.helius-rpc.com/?api-key=cc2aa914-1479-46c9-b4bb-b46c1289748a`, 'confirme');
//     return newConnection
// }


// exports.getDecimal = async (tokenAddress) => {
//     const connection = await this.connection();
//     const mintAddress = new PublicKey(tokenAddress);
//     try {
//         const mintInfo = await getMint(connection, mintAddress);

//         console.log("decimal => ", mintInfo.decimals)
//         return mintInfo.decimals;
//     } catch (error) {
//         console.error("Error fetching token decimals:", error);
//         return 0; // Return 0 or handle the error as needed
//     }
// }

// main()

// this.getDecimal("So11111111111111111111111111111111111111112")

exports.thischeckSwapAmounts = async (txSignature, pubKey, tokenA, tokenB) => {
    const connection = new Connection(`https://mainnet.helius-rpc.com/?api-key=cc2aa914-1479-46c9-b4bb-b46c1289748a`, 'confirmed');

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
                const owner = preTokenBalances[i].owner;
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


this.thischeckSwapAmounts(
    "3puMKeAXoPC8FiEoZrdsFckm3Nr2UMDox5ntr9mDU9g1RRxj1JJYyF4td2kU7KA1y1HfRNGJGZv1p6ctjBpDKWeZ",
    "2dA5SyMR3ZUDbHYER6eSmXCt9g6DZ9Td2wLoMUweh6jm",
    "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    "So11111111111111111111111111111111111111112"
)


// this.thischeckSwapAmounts(
//     "2Vt4nPzByAcDrNcyC1Ks57oqpzygEF1C1riDPETKcmUYqNkh23sUc7ErwYVhA9NAiYCHWJNn2o3xJvEXvSTZq1oQ",
//     "2dA5SyMR3ZUDbHYER6eSmXCt9g6DZ9Td2wLoMUweh6jm",
//     "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
//     "7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs"
// )