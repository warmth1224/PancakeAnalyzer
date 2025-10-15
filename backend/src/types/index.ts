export interface TokenInfo {
    address: string;
    name: string;
    symbol: string;
    decimals: number;
    totalSupply?: string;
}

export interface PoolData {
    pairAddress: string;
    token0: string;
    token1: string;
    token0Symbol: string;
    token1Symbol: string;
    reserve0: string;
    reserve1: string;
    totalSupply: string;
    liquidityUSD?: number;
    token0Price?: number;
    token1Price?: number;
    version: 'v2' | 'v3';
    fee?: number; // For V3 pools (fee tier)
    tickSpacing?: number; // For V3 pools
    sqrtPriceX96?: string; // For V3 pools
}

export interface AIAnalysis {
    summary: string;
    liquidityHealth: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical';
    risks: string[];
    opportunities: string[];
    recommendations: string[];
    score: number;
}

export interface AnalysisResult {
    tokenAddress: string;
    tokenInfo: TokenInfo;
    pools: PoolData[];
    totalLiquidityUSD: number;
    poolCount: number;
    analysis: AIAnalysis;
    timestamp: string;
}

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface Config {
    port: number;
    nodeEnv: string;
    bscRpcUrl: string;
    bscChainId: number;
    pancakeswapV2Factory: string;
    pancakeswapV2Router: string;
    pancakeswapV3Factory: string;
    openaiApiKey: string;
    aiModel: string;
    corsOrigin: string;
}