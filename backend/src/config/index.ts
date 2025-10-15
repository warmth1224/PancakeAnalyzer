import dotenv from 'dotenv';
import { Config } from '../types';

dotenv.config();

const config: Config = {
    port: parseInt(process.env.PORT || '5000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    bscRpcUrl: process.env.BSC_RPC_URL || 'https://bsc-dataseed1.binance.org/',
    bscChainId: parseInt(process.env.BSC_CHAIN_ID || '56', 10),
    pancakeswapV2Factory: process.env.PANCAKESWAP_V2_FACTORY || '0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73',
    pancakeswapV2Router: process.env.PANCAKESWAP_V2_ROUTER || '0x10ED43C718714eb63d5aA57B78B54704E256024E',
    pancakeswapV3Factory: process.env.PANCAKESWAP_V3_FACTORY || '0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865',
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    aiModel: process.env.AI_MODEL || 'gpt-4-turbo-preview',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
};

// Validate required config
const requiredEnvVars = ['OPENAI_API_KEY'];
const missingEnvVars = requiredEnvVars.filter(
    (envVar) => !process.env[envVar]
);

if (missingEnvVars.length > 0 && config.nodeEnv === 'production') {
    console.warn(
        `Warning: Missing environment variables: ${missingEnvVars.join(', ')}`
    );
}

export default config;