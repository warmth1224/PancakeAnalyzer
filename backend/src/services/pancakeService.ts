import web3Service from './web3Service';
import { PoolData, TokenInfo } from '../types';
import { STABLECOINS } from '../constants/tokens';

class PancakeService {
    /**
     * Get all pools for a token
     * Uses batching to avoid rate limiting issues
     */
    async getTokenPools(tokenAddress: string): Promise<PoolData[]> {
        try {
            // Find all pair addresses
            const pairAddresses = await web3Service.findTokenPairs(tokenAddress);

            if (pairAddresses.length === 0) {
                return [];
            }

            console.log(`Found ${pairAddresses.length} pairs for token ${tokenAddress}`);

            // Process pairs in smaller batches to avoid rate limiting
            const BATCH_SIZE = 2;
            const poolsData: PoolData[] = [];

            for (let i = 0; i < pairAddresses.length; i += BATCH_SIZE) {
                const batchAddresses = pairAddresses.slice(i, i + BATCH_SIZE);
                console.log(`Processing batch ${i / BATCH_SIZE + 1} of ${Math.ceil(pairAddresses.length / BATCH_SIZE)}`);

                const batchPromises = batchAddresses.map(async (pairAddress) => {
                    try {
                        // Determine if this is a V2 or V3 pool
                        const isV3 = await web3Service.isV3Pool(pairAddress);

                        let pairInfo;
                        if (isV3) {
                            console.log(`Processing V3 pool: ${pairAddress}`);
                            pairInfo = await web3Service.getV3PoolInfo(pairAddress);
                        } else {
                            console.log(`Processing V2 pair: ${pairAddress}`);
                            pairInfo = await web3Service.getPairInfo(pairAddress);
                        }

                        // Get token info for both tokens - use cached data when possible
                        const [token0Info, token1Info] = await Promise.all([
                            web3Service.getTokenInfo(pairInfo.token0),
                            web3Service.getTokenInfo(pairInfo.token1),
                        ]);

                        // Calculate reserves in human-readable format
                        const reserve0Formatted = isV3 ? pairInfo.reserve0 : web3Service.formatUnits(
                            pairInfo.reserve0,
                            token0Info.decimals
                        );
                        const reserve1Formatted = isV3 ? pairInfo.reserve1 : web3Service.formatUnits(
                            pairInfo.reserve1,
                            token1Info.decimals
                        );

                        // Calculate prices
                        const token0Price = parseFloat(reserve1Formatted) / parseFloat(reserve0Formatted);
                        const token1Price = parseFloat(reserve0Formatted) / parseFloat(reserve1Formatted);

                        // Estimate USD liquidity (if paired with stablecoin)
                        let liquidityUSD: number | undefined;

                        // Use the stablecoins from our constants file
                        if (STABLECOINS.includes(token0Info.address.toLowerCase())) {
                            liquidityUSD = parseFloat(reserve0Formatted) * 2;
                        } else if (STABLECOINS.includes(token1Info.address.toLowerCase())) {
                            liquidityUSD = parseFloat(reserve1Formatted) * 2;
                        }

                        const poolData: PoolData = {
                            pairAddress: pairInfo.pairAddress,
                            token0: pairInfo.token0,
                            token1: pairInfo.token1,
                            token0Symbol: token0Info.symbol,
                            token1Symbol: token1Info.symbol,
                            reserve0: reserve0Formatted,
                            reserve1: reserve1Formatted,
                            totalSupply: pairInfo.totalSupply,
                            liquidityUSD,
                            token0Price,
                            token1Price,
                            version: pairInfo.version,
                        };

                        // Add V3-specific data if available
                        if (isV3 && 'fee' in pairInfo) {
                            poolData.fee = pairInfo.fee;
                            poolData.tickSpacing = pairInfo.tickSpacing;
                            poolData.sqrtPriceX96 = pairInfo.sqrtPriceX96;
                        }

                        return poolData;
                    } catch (error) {
                        console.error(`Error fetching pool data for ${pairAddress}:`, error);
                        return null;
                    }
                });

                const batchResults = await Promise.all(batchPromises);

                // Add valid pools to our results
                poolsData.push(...batchResults.filter((pool): pool is PoolData => pool !== null));

                // Add a small delay between batches to avoid rate limiting
                if (i + BATCH_SIZE < pairAddresses.length) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }

            return poolsData;
        } catch (error) {
            throw new Error(`Failed to get token pools: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Calculate total liquidity across all pools
     */
    calculateTotalLiquidity(pools: PoolData[]): number {
        return pools.reduce((total, pool) => {
            return total + (pool.liquidityUSD || 0);
        }, 0);
    }

    /**
     * Get the largest pool by liquidity
     */
    getLargestPool(pools: PoolData[]): PoolData | null {
        if (pools.length === 0) return null;

        return pools.reduce((largest, pool) => {
            const largestLiquidity = largest.liquidityUSD || 0;
            const poolLiquidity = pool.liquidityUSD || 0;
            return poolLiquidity > largestLiquidity ? pool : largest;
        });
    }

    /**
     * Analyze pool distribution
     */
    analyzePoolDistribution(pools: PoolData[]): {
        totalPools: number;
        poolsWithUSDValue: number;
        averageLiquidity: number;
        largestPool: PoolData | null;
    } {
        const poolsWithUSD = pools.filter(p => p.liquidityUSD !== undefined);
        const totalLiquidity = this.calculateTotalLiquidity(pools);

        return {
            totalPools: pools.length,
            poolsWithUSDValue: poolsWithUSD.length,
            averageLiquidity: poolsWithUSD.length > 0 ? totalLiquidity / poolsWithUSD.length : 0,
            largestPool: this.getLargestPool(pools),
        };
    }

    /**
     * Check if token has sufficient liquidity
     */
    hasHealthyLiquidity(totalLiquidityUSD: number): boolean {
        // Consider $10,000+ as healthy liquidity
        return totalLiquidityUSD >= 10000;
    }

    /**
     * Detect potential risks based on pool data
     */
    detectRisks(pools: PoolData[], totalLiquidityUSD: number): string[] {
        const risks: string[] = [];

        // Low liquidity risk
        if (totalLiquidityUSD < 10000) {
            risks.push('Low total liquidity - high slippage risk');
        }

        // Single pool concentration risk
        const largestPool = this.getLargestPool(pools);
        if (largestPool && largestPool.liquidityUSD) {
            const concentration = (largestPool.liquidityUSD / totalLiquidityUSD) * 100;
            if (concentration > 90) {
                risks.push('Liquidity highly concentrated in single pool');
            }
        }

        // Few pools risk
        if (pools.length < 2) {
            risks.push('Limited trading pairs available');
        }

        // Very low liquidity in individual pools
        const lowLiquidityPools = pools.filter(
            p => p.liquidityUSD && p.liquidityUSD < 1000
        );
        if (lowLiquidityPools.length > 0) {
            risks.push(`${lowLiquidityPools.length} pool(s) with very low liquidity (<$1,000)`);
        }

        return risks;
    }
}

export default new PancakeService();