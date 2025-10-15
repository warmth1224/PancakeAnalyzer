# PancakeSwap Pool Analyzer

A fullstack application that analyzes PancakeSwap liquidity pools using AI-powered insights. Enter any token contract address to get detailed liquidity analysis, risk assessment, and trading recommendations.

## 🚀 Features

- **Real-time Pool Data**: Fetches live liquidity data from PancakeSwap V2/V3
- **AI-Powered Analysis**: Uses AI to analyze liquidity health, risks, and opportunities
- **Multi-Pool Support**: Analyzes all pools for a given token
- **Risk Assessment**: Identifies potential risks like low liquidity, impermanent loss
- **Clean UI**: Modern, responsive interface built with Next.js and Tailwind CSS
- **Error Handling**: Comprehensive error handling and validation

## 🛠️ Tech Stack

### Backend

- **Express.js**: REST API server
- **Web3.js/Ethers.js**: Blockchain interaction
- **OpenAI API**: AI-powered analysis
- **Axios**: HTTP client for external APIs

### Frontend

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Data visualization

## 📋 Prerequisites

- Node.js 18+ and npm
- OpenAI API key (or other AI provider)
- BSC RPC endpoint (public or private like Infura, Alchemy)

## 🔧 Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd pancake
```

### 2. Install Dependencies

```bash
npm run install:all
```

Or manually:

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configure Environment Variables

#### Backend (.env)

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development

# BSC Network
BSC_RPC_URL=https://bsc-dataseed1.binance.org/
BSC_CHAIN_ID=56

# PancakeSwap Contracts
PANCAKESWAP_V2_FACTORY=0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73
PANCAKESWAP_V2_ROUTER=0x10ED43C718714eb63d5aA57B78B54704E256024E
PANCAKESWAP_V3_FACTORY=0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865

# AI API
OPENAI_API_KEY=your_openai_api_key_here
AI_MODEL=gpt-4-turbo-preview

# CORS
CORS_ORIGIN=http://localhost:3000
```

#### Frontend (.env.local)

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 4. Run the Application

#### Development Mode

```bash
npm run dev
```

This starts both backend (port 5000) and frontend (port 3000).

Or run separately:

```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

#### Production Mode

```bash
npm run build
npm start
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 📖 API Documentation

### Endpoints

#### `GET /api/health`

Health check endpoint.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### `POST /api/analyze`

Analyze a token's liquidity pools.

**Request Body:**

```json
{
  "tokenAddress": "0x..."
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "tokenAddress": "0x...",
    "tokenInfo": {
      "name": "Token Name",
      "symbol": "TKN",
      "decimals": 18
    },
    "pools": [
      {
        "pairAddress": "0x...",
        "token0": "0x...",
        "token1": "0x...",
        "reserve0": "1000000",
        "reserve1": "2000000",
        "totalSupply": "1414213",
        "liquidityUSD": 50000
      }
    ],
    "analysis": {
      "summary": "AI-generated summary",
      "liquidityHealth": "Good/Fair/Poor",
      "risks": ["Risk 1", "Risk 2"],
      "opportunities": ["Opportunity 1"],
      "recommendations": ["Recommendation 1"]
    }
  }
}
```

#### `GET /api/token/:address`

Get basic token information.

**Response:**

```json
{
  "success": true,
  "data": {
    "address": "0x...",
    "name": "Token Name",
    "symbol": "TKN",
    "decimals": 18,
    "totalSupply": "1000000000"
  }
}
```

## 🎯 Usage

1. Open the application at http://localhost:3000
2. Enter a BEP-20 token contract address (e.g., CAKE token: `0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82`)
3. Click "Analyze"
4. View the liquidity data and AI-powered analysis

## 🧪 Example Token Addresses (BSC Mainnet)

- **CAKE**: `0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82`
- **BUSD**: `0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56`
- **USDT**: `0x55d398326f99059fF775485246999027B3197955`
- **WBNB**: `0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c`

## 🏗️ Project Structure

```
pancake/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── index.ts          # Configuration
│   │   ├── services/
│   │   │   ├── web3Service.ts    # Web3 interactions
│   │   │   ├── pancakeService.ts # PancakeSwap data
│   │   │   └── aiService.ts      # AI analysis
│   │   ├── routes/
│   │   │   └── api.ts            # API routes
│   │   ├── middleware/
│   │   │   └── errorHandler.ts  # Error handling
│   │   ├── types/
│   │   │   └── index.ts          # TypeScript types
│   │   └── server.ts             # Express app
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx          # Home page
│   │   │   └── layout.tsx        # Root layout
│   │   ├── components/
│   │   │   ├── AnalyzerForm.tsx  # Input form
│   │   │   ├── PoolData.tsx      # Pool display
│   │   │   └── AIAnalysis.tsx    # AI insights
│   │   ├── services/
│   │   │   └── api.ts            # API client
│   │   └── types/
│   │       └── index.ts          # TypeScript types
│   ├── package.json
│   └── tsconfig.json
├── package.json
└── README.md
```

## 🔍 How It Works

1. **User Input**: User enters a token contract address
2. **Token Validation**: Backend validates the address and fetches token info
3. **Pool Discovery**: Queries PancakeSwap factory to find all pools containing the token
4. **Data Fetching**: Retrieves reserves, liquidity, and trading data for each pool
5. **AI Analysis**: Sends pool data to AI API for analysis
6. **Results Display**: Frontend displays pools and AI insights

## 🛡️ Error Handling

The application handles various error scenarios:

- Invalid token addresses
- Non-existent tokens
- Network errors
- API rate limits
- Missing environment variables

## 🚧 Future Enhancements

- [ ] Support for PancakeSwap V3 pools
- [ ] Historical data and charts
- [ ] Price impact calculator
- [ ] Wallet connection for personalized analysis
- [ ] Multi-chain support (Ethereum, Polygon, etc.)
- [ ] Real-time WebSocket updates
- [ ] Export analysis reports
- [ ] Comparison between multiple tokens

## 📝 Notes

- Uses public BSC RPC by default (may be rate-limited)
- AI analysis requires valid OpenAI API key
- Pool data is fetched in real-time from the blockchain
- USD values are estimated based on common stablecoin pairs

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🆘 Troubleshooting

### Backend won't start

- Check if port 5000 is available
- Verify environment variables are set correctly
- Ensure Node.js version is 18+

### Frontend won't connect to backend

- Verify backend is running on port 5000
- Check CORS settings in backend
- Ensure `NEXT_PUBLIC_API_URL` is set correctly

### Web3 errors

- Verify BSC RPC URL is accessible
- Check if you're rate-limited (use private RPC if needed)
- Ensure contract addresses are correct

### AI analysis fails

- Verify OpenAI API key is valid
- Check API quota/credits
- Review AI service logs for errors

## 📧 Support

For issues or questions, please open an issue on GitHub.
