# 🚀 Telegram Trading Bot

A powerful, automated cryptocurrency trading bot built for Telegram, enabling seamless trading on the Solana blockchain. Trade Bitcoin, Ethereum, and Solana directly from your Telegram chat with lightning-fast execution and minimal fees.

## ✨ Features

### 🔐 Wallet Management
- **Create Wallet**: Generate new Solana wallets instantly
- **Import Wallet**: Import existing wallets using private keys
- **View Wallet**: Check your wallet addresses and balances
- **Secure Storage**: Encrypted wallet management in MongoDB

### 📈 Trading Capabilities
- **Long & Short Positions**: Trade with leverage on both sides of the market
- **Multi-Asset Support**: Trade BTC, ETH, and SOL against USDC
- **Take Profit & Stop Loss**: Set automated exit strategies (0.5% - 2%)
- **Real-time Price Feeds**: Live market data from Jupiter aggregator
- **Automated Execution**: Fast, automated trade execution via Solana blockchain

### 💼 Portfolio Management
- **View Assets**: Real-time portfolio valuation
- **Position Tracking**: Monitor all open positions with P&L calculations
- **Close Positions**: Close individual or all positions at once
- **Transaction History**: Track all your trades and transactions

### ⚡ Performance
- **Lightning Fast**: Solana's high-speed blockchain ensures instant execution
- **Low Fees**: Minimal transaction costs compared to traditional platforms
- **24/7 Availability**: Trade anytime, anywhere via Telegram

## 🛠️ Technology Stack

- **Backend**: Node.js with Fastify
- **Bot Framework**: node-telegram-bot-api
- **Blockchain**: Solana Web3.js, SPL Token
- **Database**: MongoDB (Mongoose)
- **Cache**: Redis
- **DEX Integration**: Jupiter Aggregator API
- **Price Data**: Jupiter Perps API, CoinGecko API

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB instance
- Redis server
- Solana RPC endpoint
- Telegram Bot Token

## 🚀 Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   PORT=8080
   DATABASE_URL=your_mongodb_connection_url
   TOKEN=your_telegram_bot_token
   RPC_URL=your_solana_rpc_url
   PRIVATE_KEY=your_wallet_private_key
   ```

3. **Start the bot**
   ```bash
   npm start
   ```

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port number | Yes |
| `DATABASE_URL` | MongoDB connection string | Yes |
| `TOKEN` | Telegram Bot API token | Yes |
| `RPC_URL` | Solana RPC endpoint URL | Yes |
| `PRIVATE_KEY` | Master wallet private key | Optional |

### Supported Tokens

The bot supports trading the following tokens on Solana:

- **SOL** (Wrapped Solana): `So11111111111111111111111111111111111111112`
- **WBTC** (Wrapped Bitcoin): `3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh`
- **WETH** (Wrapped Ethereum): `7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs`
- **USDC**: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`
- **USDT**: `Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB`

## 📱 Bot Commands

| Command | Description |
|---------|-------------|
| `/start` | Initialize bot and wallet options |
| `/order` | Open a new trading position |
| `/position` | View or close positions |
| `/funds_management` | Manage funds and view assets |
| `/stop_trade` | Stop trading operations |
| `/resume_trade` | Resume trading operations |
| `/subscription` | Manage bot subscription |

## 🔄 Trading Flow

1. **Start**: Use `/start` to initialize your wallet
2. **Select Token**: Choose BTC, ETH, or SOL
3. **Position Type**: Select Long 📈 or Short 📉
4. **Set Parameters**: Configure Take Profit and Stop Loss
5. **Confirm**: Review and confirm your trade
6. **Monitor**: Track your position in real-time
7. **Close**: Exit when your targets are hit or manually

## 📊 Project Structure

```
telegram-trading-bot/
├── component/              # Bot message and query controllers
│   ├── bot.message.controller.js
│   └── bot.query.controller.js
├── config/                 # Configuration files
│   └── index.js
├── controller/            # Main controllers
│   ├── bot.controller.js
│   ├── mongoose.controller.js
│   └── trade.controller.js
├── lib/                   # Web3 and blockchain utilities
│   └── lib.web3.js
├── master/                # Core services
│   ├── botbackend.js
│   ├── fastify.js
│   ├── mongoose.js
│   └── redis.js
├── models/                # Database models
│   ├── botusers.model.js
│   ├── messageId.model.js
│   ├── orders.model.js
│   └── wallets.model.js
├── .env_example           # Environment variables template
├── .gitignore
├── package.json
└── server.js              # Application entry point
```

## 🔒 Security Considerations

- **Private Keys**: Never share your private keys. Store them securely in environment variables.
- **RPC Endpoints**: Use reliable and secure RPC endpoints.
- **Database**: Ensure your MongoDB instance is properly secured with authentication.
- **Access Control**: Implement proper user authentication and authorization.
- **Rate Limiting**: Consider implementing rate limiting to prevent abuse.

## 🧪 Testing

Run tests using:
```bash
npm test
```

## 📈 API Integrations

### Jupiter Aggregator
- **Quote API**: `https://quote-api.jup.ag/v6/quote`
- **Swap API**: `https://quote-api.jup.ag/v6/swap`
- **Perps API**: `https://perps-api.jup.ag/v1/market-stats`

### Price Feeds
Real-time price data is fetched from Jupiter Perps API for accurate market pricing.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## ⚠️ Disclaimer

**IMPORTANT**: This bot is for educational purposes. Cryptocurrency trading involves substantial risk of loss. Users are responsible for:

- Understanding the risks involved in crypto trading
- Managing their own funds and private keys
- Complying with local regulations
- Any financial losses incurred

The developers are not responsible for any financial losses or damages resulting from the use of this bot.

## 🐛 Known Issues

- Transaction confirmation times may vary based on network congestion
- Position closing requires sufficient gas fees in the wallet
- Market volatility may affect execution prices

## 🚧 Roadmap

- [ ] Multi-user support with individual wallets
- [ ] Advanced charting and technical indicators
- [ ] Copy trading functionality
- [ ] Automated trading strategies
- [ ] Portfolio analytics dashboard
- [ ] Support for more tokens and trading pairs
- [ ] Mobile app companion
- [ ] Risk management tools


## 🙏 Acknowledgments

- [Solana Foundation](https://solana.com/)
- [Jupiter Exchange](https://jup.ag/)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [Project Serum](https://www.projectserum.com/)

---

**⚡ Built with Solana | 🤖 Powered by Telegram**

