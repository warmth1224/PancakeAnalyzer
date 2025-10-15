import { ethers } from 'ethers';
import config from '../config';
import { TokenInfo } from '../types';
import { KNOWN_TOKENS } from '../constants/tokens';

// ERC20 ABI (minimal)
const ERC20_ABI = [
    'function name() view returns (string)',
    'function symbol() view returns (string)',
    'function decimals() view returns (uint8)',
    'function totalSupply() view returns (uint256)',
    'function balanceOf(address) view returns (uint256)',
];

// PancakeSwap V2 Factory ABI
const FACTORY_V2_ABI = [
    'function getPair(address tokenA, address tokenB) view returns (address pair)',
    'function allPairs(uint256) view returns (address pair)',
    'function allPairsLength() view returns (uint256)',
];

// PancakeSwap V2 Pair ABI
const PAIR_V2_ABI = [
    'function token0() view returns (address)',
    'function token1() view returns (address)',
    'function getReserves() view returns (uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast)',
    'function totalSupply() view returns (uint256)',
    'function balanceOf(address) view returns (uint256)',
];

// PancakeSwap V3 Factory ABI
const FACTORY_V3_ABI = [
    'function getPool(address tokenA, address tokenB, uint24 fee) view returns (address pool)',
    'function feeAmountTickSpacing(uint24 fee) view returns (int24)',
];

// PancakeSwap V3 Pool ABI
const POOL_V3_ABI = [
    'function token0() view returns (address)',
    'function token1() view returns (address)',
    'function fee() view returns (uint24)',
    'function tickSpacing() view returns (int24)',
    'function liquidity() view returns (uint128)',
    'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
];

class Web3Service {
    private provider: ethers.JsonRpcProvider;
    private factoryV2Contract: ethers.Contract;
    private factoryV3Contract: ethers.Contract;

    // Common fee tiers for PancakeSwap V3
    private v3FeeTiers = [100, 500, 2500, 10000]; // 0.01%, 0.05%, 0.25%, 1%

    constructor() {
        this.provider = new ethers.JsonRpcProvider(config.bscRpcUrl);
        this.factoryV2Contract = new ethers.Contract(
            config.pancakeswapV2Factory,
            FACTORY_V2_ABI,
            this.provider
        );
        this.factoryV3Contract = new ethers.Contract(
            config.pancakeswapV3Factory,
            FACTORY_V3_ABI,
            this.provider
        );
    }

    /**
     * Validate if an address is a valid Ethereum address
     */
    isValidAddress(address: string): boolean {
        return ethers.isAddress(address);
    }

    /**
     * Get token information
     * Uses pre-defined token data for common tokens to reduce RPC calls
     */
    async getTokenInfo(tokenAddress: string): Promise<TokenInfo> {
        // Normalize address to lowercase for comparison
        const normalizedAddress = tokenAddress.toLowerCase();

        // Check if this is a known token
        if (KNOWN_TOKENS[normalizedAddress]) {
            // Return cached token info to avoid RPC call
            const knownToken = KNOWN_TOKENS[normalizedAddress];

            // If we need the latest totalSupply, we could update it here
            // but for most analysis purposes, the cached data is sufficient
            return knownToken;
        }

        // For unknown tokens, fetch data from blockchain
        try {
            const tokenContract = new ethers.Contract(
                tokenAddress,
                ERC20_ABI,
                this.provider
            );

            const [name, symbol, decimals, totalSupply] = await Promise.all([
                tokenContract.name(),
                tokenContract.symbol(),
                tokenContract.decimals(),
                tokenContract.totalSupply(),
            ]);

            return {
                address: tokenAddress,
                name,
                symbol,
                decimals: Number(decimals),
                totalSupply: ethers.formatUnits(totalSupply, decimals),
            };
        } catch (error) {
            throw new Error(`Failed to fetch token info: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Get V2 pair address for two tokens
     */
    async getV2PairAddress(tokenA: string, tokenB: string): Promise<string> {
        try {
            const pairAddress = await this.factoryV2Contract.getPair(tokenA, tokenB);
            return pairAddress;
        } catch (error) {
            throw new Error(`Failed to get V2 pair address: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Get V3 pool address for two tokens and a fee tier
     */
    async getV3PoolAddress(tokenA: string, tokenB: string, fee: number): Promise<string> {
        try {
            const poolAddress = await this.factoryV3Contract.getPool(tokenA, tokenB, fee);
            return poolAddress;
        } catch (error) {
            throw new Error(`Failed to get V3 pool address: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Get V3 pool info
     */
    async getV3PoolInfo(poolAddress: string, retries = 3, delay = 1000) {
        let lastError;

        for (let attempt = 0; attempt < retries; attempt++) {
            try {
                const poolContract = new ethers.Contract(
                    poolAddress,
                    POOL_V3_ABI,
                    this.provider
                );

                // Get token addresses and fee
                const [token0, token1, fee, tickSpacing, liquidity, slot0] = await Promise.all([
                    poolContract.token0(),
                    poolContract.token1(),
                    poolContract.fee(),
                    poolContract.tickSpacing(),
                    poolContract.liquidity(),
                    poolContract.slot0(),
                ]);

                // Get token info
                const [token0Info, token1Info] = await Promise.all([
                    this.getTokenInfo(token0),
                    this.getTokenInfo(token1),
                ]);

                // Calculate price from sqrtPriceX96
                const sqrtPriceX96 = slot0[0].toString();
                const price = this.calculateV3Price(
                    sqrtPriceX96,
                    token0Info.decimals,
                    token1Info.decimals
                );

                // Calculate reserves based on price and liquidity
                // This is an approximation as V3 uses concentrated liquidity
                const reserve1 = ethers.formatUnits(liquidity, token1Info.decimals);
                const reserve0 = parseFloat(reserve1) / price;

                return {
                    pairAddress: poolAddress,
                    token0,
                    token1,
                    reserve0: reserve0.toString(),
                    reserve1,
                    totalSupply: liquidity.toString(),
                    fee: Number(fee),
                    tickSpacing: Number(tickSpacing),
                    sqrtPriceX96,
                    version: 'v3' as const,
                };
            } catch (error) {
                lastError = error;
                console.log(`Attempt ${attempt + 1} failed for V3 pool ${poolAddress}: ${error instanceof Error ? error.message : 'Unknown error'}`);

                if (attempt < retries - 1) {
                    const backoffDelay = delay * Math.pow(2, attempt);
                    await new Promise(resolve => setTimeout(resolve, backoffDelay));
                }
            }
        }

        throw new Error(`Failed to get V3 pool info after ${retries} attempts: ${lastError instanceof Error ? lastError.message : 'Unknown error'}`);
    }

    /**
     * Calculate price from sqrtPriceX96 (V3 specific)
     */
    calculateV3Price(sqrtPriceX96: string, decimals0: number, decimals1: number): number {
        const Q96 = BigInt(2) ** BigInt(96);
        const sqrtPrice = BigInt(sqrtPriceX96);

        // Calculate price = (sqrtPriceX96 / 2^96)^2 * (10^decimals0 / 10^decimals1)
        const price = Number((sqrtPrice * sqrtPrice * BigInt(10 ** decimals0)) / (Q96 * Q96 * BigInt(10 ** decimals1)));

        return price;
    }

    /**
     * Get V2 pair reserves and info with retry mechanism
     */
    async getPairInfo(pairAddress: string, retries = 3, delay = 1000) {
        let lastError;

        for (let attempt = 0; attempt < retries; attempt++) {
            try {
                const pairContract = new ethers.Contract(
                    pairAddress,
                    PAIR_V2_ABI,
                    this.provider
                );

                // Get token addresses first
                const [token0, token1] = await Promise.all([
                    pairContract.token0(),
                    pairContract.token1(),
                ]);

                // Small delay to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, 200));

                // Then get reserves and supply
                const [reserves, totalSupply] = await Promise.all([
                    pairContract.getReserves(),
                    pairContract.totalSupply(),
                ]);

                return {
                    pairAddress,
                    token0,
                    token1,
                    reserve0: reserves[0].toString(),
                    reserve1: reserves[1].toString(),
                    totalSupply: totalSupply.toString(),
                    version: 'v2' as const,
                };
            } catch (error) {
                lastError = error;
                console.log(`Attempt ${attempt + 1} failed for V2 pair ${pairAddress}: ${error instanceof Error ? error.message : 'Unknown error'}`);

                // If this is not the last attempt, wait before retrying
                if (attempt < retries - 1) {
                    // Exponential backoff
                    const backoffDelay = delay * Math.pow(2, attempt);
                    await new Promise(resolve => setTimeout(resolve, backoffDelay));
                }
            }
        }

        throw new Error(`Failed to get V2 pair info after ${retries} attempts: ${lastError instanceof Error ? lastError.message : 'Unknown error'}`);
    }

    /**
     * Find all pairs for a token by scanning common pairs
     * Uses a batch approach to reduce rate limiting issues
     * Returns both V2 and V3 pairs
     */
    async findTokenPairs(tokenAddress: string): Promise<string[]> {
        // Use the addresses from our constants file
        const baseTokens = Object.values(KNOWN_TOKENS).map(token => token.address);
        const pairs: string[] = [];
        const normalizedTokenAddress = tokenAddress.toLowerCase();

        // Process in smaller batches to avoid rate limiting
        const BATCH_SIZE = 2;

        console.log(`Finding pairs for token ${tokenAddress} with ${baseTokens.length} base tokens`);

        // First, find V2 pairs
        for (let i = 0; i < baseTokens.length; i += BATCH_SIZE) {
            const batchTokens = baseTokens.slice(i, i + BATCH_SIZE);
            console.log(`Processing V2 batch ${i / BATCH_SIZE + 1} of ${Math.ceil(baseTokens.length / BATCH_SIZE)}`);

            const batchPromises = batchTokens.map(async (baseToken) => {
                // Skip if it's the same token
                if (baseToken.toLowerCase() === normalizedTokenAddress) {
                    return null;
                }

                try {
                    const pairAddress = await this.getV2PairAddress(tokenAddress, baseToken);

                    // Check if pair exists (not zero address)
                    if (pairAddress !== ethers.ZeroAddress) {
                        return pairAddress;
                    }
                } catch (error) {
                    // Continue if pair doesn't exist
                    console.log(`No V2 pair found for ${tokenAddress} and ${baseToken}`);
                }
                return null;
            });

            // Wait for this batch to complete
            const batchResults = await Promise.all(batchPromises);

            // Add valid pairs to our results
            pairs.push(...batchResults.filter((address): address is string =>
                address !== null && address !== ethers.ZeroAddress
            ));

            // Add a small delay between batches to avoid rate limiting
            if (i + BATCH_SIZE < baseTokens.length) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }

        // Then, find V3 pools for each fee tier
        for (let i = 0; i < baseTokens.length; i += BATCH_SIZE) {
            const batchTokens = baseTokens.slice(i, i + BATCH_SIZE);
            console.log(`Processing V3 batch ${i / BATCH_SIZE + 1} of ${Math.ceil(baseTokens.length / BATCH_SIZE)}`);

            for (const fee of this.v3FeeTiers) {
                const batchPromises = batchTokens.map(async (baseToken) => {
                    // Skip if it's the same token
                    if (baseToken.toLowerCase() === normalizedTokenAddress) {
                        return null;
                    }

                    try {
                        const poolAddress = await this.getV3PoolAddress(tokenAddress, baseToken, fee);

                        // Check if pool exists (not zero address)
                        if (poolAddress !== ethers.ZeroAddress) {
                            return poolAddress;
                        }
                    } catch (error) {
                        // Continue if pool doesn't exist
                        console.log(`No V3 pool found for ${tokenAddress} and ${baseToken} with fee ${fee}`);
                    }
                    return null;
                });

                // Wait for this batch to complete
                const batchResults = await Promise.all(batchPromises);

                // Add valid pools to our results
                pairs.push(...batchResults.filter((address): address is string =>
                    address !== null && address !== ethers.ZeroAddress
                ));

                // Add a small delay between fee tiers to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, 300));
            }

            // Add a small delay between batches to avoid rate limiting
            if (i + BATCH_SIZE < baseTokens.length) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }

        return pairs;
    }

    /**
     * Determine if a pool is V2 or V3
     * This is a helper method to identify the pool version
     */
    async isV3Pool(poolAddress: string): Promise<boolean> {
        try {
            // Try to access a V3-specific method
            const poolContract = new ethers.Contract(
                poolAddress,
                ['function fee() view returns (uint24)'],
                this.provider
            );

            await poolContract.fee();
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Get current block number
     */
    async getBlockNumber(): Promise<number> {
        return await this.provider.getBlockNumber();
    }

    /**
     * Format units helper
     */
    formatUnits(value: string | bigint, decimals: number): string {
        return ethers.formatUnits(value, decimals);
    }

    /**
     * Parse units helper
     */
    parseUnits(value: string, decimals: number): bigint {
        return ethers.parseUnits(value, decimals);
    }
}

export default new Web3Service();