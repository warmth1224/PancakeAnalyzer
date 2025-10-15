import { Router, Request, Response } from 'express';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import web3Service from '../services/web3Service';
import pancakeService from '../services/pancakeService';
import aiService from '../services/aiService';
import { ApiResponse, AnalysisResult } from '../types';

const router = Router();

/**
 * Health check endpoint
 */
router.get('/health', (req: Request, res: Response) => {
    const response: ApiResponse = {
        success: true,
        data: {
            status: 'ok',
            timestamp: new Date().toISOString(),
        },
    };
    res.json(response);
});

/**
 * Get token information
 */
router.get('/token/:address', asyncHandler(async (req: Request, res: Response) => {
    const { address } = req.params;

    if (!web3Service.isValidAddress(address)) {
        throw new AppError('Invalid token address', 400);
    }

    const tokenInfo = await web3Service.getTokenInfo(address);

    const response: ApiResponse = {
        success: true,
        data: tokenInfo,
    };

    res.json(response);
}));

/**
 * Analyze token liquidity
 */
router.post('/analyze', asyncHandler(async (req: Request, res: Response) => {
    const { tokenAddress } = req.body;

    if (!tokenAddress) {
        throw new AppError('Token address is required', 400);
    }

    if (!web3Service.isValidAddress(tokenAddress)) {
        throw new AppError('Invalid token address format', 400);
    }

    // Get token info
    const tokenInfo = await web3Service.getTokenInfo(tokenAddress);

    // Get all pools
    const pools = await pancakeService.getTokenPools(tokenAddress);

    if (pools.length === 0) {
        throw new AppError('No liquidity pools found for this token', 404);
    }

    // Calculate total liquidity
    const totalLiquidityUSD = pancakeService.calculateTotalLiquidity(pools);

    // Get AI analysis
    const analysis = await aiService.analyzeLiquidity(
        tokenInfo,
        pools,
        totalLiquidityUSD
    );

    const result: AnalysisResult = {
        tokenAddress,
        tokenInfo,
        pools,
        totalLiquidityUSD,
        poolCount: pools.length,
        analysis,
        timestamp: new Date().toISOString(),
    };

    const response: ApiResponse<AnalysisResult> = {
        success: true,
        data: result,
    };

    res.json(response);
}));

/**
 * Get pools for a token
 */
router.get('/pools/:address', asyncHandler(async (req: Request, res: Response) => {
    const { address } = req.params;

    if (!web3Service.isValidAddress(address)) {
        throw new AppError('Invalid token address', 400);
    }

    const pools = await pancakeService.getTokenPools(address);

    const response: ApiResponse = {
        success: true,
        data: {
            tokenAddress: address,
            pools,
            poolCount: pools.length,
            totalLiquidityUSD: pancakeService.calculateTotalLiquidity(pools),
        },
    };

    res.json(response);
}));

export default router;