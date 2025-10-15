---
description: Repository Information Overview
alwaysApply: true
---

# PancakeSwap Pool Analyzer Information

## Summary

A fullstack application that analyzes PancakeSwap liquidity pools using AI-powered insights. The system fetches real-time data from PancakeSwap V2/V3 and provides detailed liquidity analysis, risk assessment, and trading recommendations for any BEP-20 token.

## Structure

- **backend/**: Express.js API server with Web3 integration
- **frontend/**: Next.js 14 application with React and TypeScript
- **Root files**: Configuration, documentation, and workspace setup

## Repository Components

- **Backend API**: Handles blockchain interactions, data processing, and AI analysis
- **Frontend UI**: Provides user interface for token analysis and result visualization
- **Workspace Config**: Manages the monorepo structure with npm workspaces

## Projects

### Backend (Express.js API)

**Configuration File**: backend/package.json

#### Language & Runtime

**Language**: TypeScript
**Version**: ES2020 target
**Build System**: tsc (TypeScript compiler)
**Package Manager**: npm

#### Dependencies

**Main Dependencies**:

- express: ^4.18.2 (Web server)
- ethers: ^6.9.0 (Blockchain interaction)
- openai: ^4.20.1 (AI integration)
- axios: ^1.6.2 (HTTP client)
- cors: ^2.8.5 (Cross-origin resource sharing)
- dotenv: ^16.3.1 (Environment variables)

**Development Dependencies**:

- typescript: ^5.3.3
- ts-node-dev: ^2.0.0 (Development server)
- eslint: ^8.56.0 (Code linting)

#### Build & Installation

```bash
cd backend
npm install
npm run build  # Compiles TypeScript to JavaScript
npm start      # Runs the compiled code
```

#### Testing

**Framework**: Jest (configured but no tests implemented yet)
**Run Command**:

```bash
npm test
```

### Frontend (Next.js Application)

**Configuration File**: frontend/package.json

#### Language & Runtime

**Language**: TypeScript
**Version**: ES2020 target
**Build System**: Next.js
**Package Manager**: npm

#### Dependencies

**Main Dependencies**:

- next: 14.0.4 (React framework)
- react: ^18.2.0
- react-dom: ^18.2.0
- axios: ^1.6.2 (HTTP client)
- recharts: ^2.10.3 (Data visualization)
- clsx: ^2.0.0 (Conditional class names)

**Development Dependencies**:

- typescript: ^5.3.3
- tailwindcss: ^3.4.0 (Utility-first CSS)
- eslint: ^8.56.0
- postcss: ^8.4.32
- autoprefixer: ^10.4.16

#### Build & Installation

```bash
cd frontend
npm install
npm run build  # Builds the Next.js application
npm start      # Runs the production build
```

## Environment Configuration

### Backend (.env)

- PORT: API server port (default: 5000)
- BSC_RPC_URL: Binance Smart Chain RPC endpoint
- OPENAI_API_KEY: API key for OpenAI integration
- AI_MODEL: OpenAI model to use (default: gpt-4-turbo-preview)
- CORS_ORIGIN: Allowed frontend origin

### Frontend (.env.local)

- NEXT_PUBLIC_API_URL: Backend API URL (default: http://localhost:5000)

## Main Entry Points

- **Backend**: backend/src/server.ts
- **Frontend**: frontend/src/app/page.tsx

## Key Services

- **web3Service**: Handles blockchain interactions and data fetching
- **pancakeService**: Processes pool data and performs analysis
- **aiService**: Integrates with OpenAI for advanced insights

## Prerequisites

- Node.js 18+ and npm
- OpenAI API key
- BSC RPC endpoint (public or private)
