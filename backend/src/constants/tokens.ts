import { TokenInfo } from '../types';

/**
 * Pre-defined token information for common BSC tokens
 * This helps reduce RPC calls and avoid rate limiting
 */
export const KNOWN_TOKENS: Record<string, TokenInfo> = {
    // CAKE - PancakeSwap Token
    '0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82': {
        address: '0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82',
        name: 'PancakeSwap Token',
        symbol: 'CAKE',
        decimals: 18,
        totalSupply: '0'  // Will be updated dynamically if needed
    },

    // BUSD - Binance USD
    '0xe9e7cea3dedca5984780bafc599bd69add087d56': {
        address: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
        name: 'Binance USD',
        symbol: 'BUSD',
        decimals: 18,
        totalSupply: '0'
    },

    // USDT - Tether USD
    '0x55d398326f99059ff775485246999027b3197955': {
        address: '0x55d398326f99059fF775485246999027B3197955',
        name: 'Tether USD',
        symbol: 'USDT',
        decimals: 18,
        totalSupply: '0'
    },

    // USDC - USD Coin
    '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d': {
        address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
        name: 'USD Coin',
        symbol: 'USDC',
        decimals: 18,
        totalSupply: '0'
    },

    // WBNB - Wrapped BNB
    '0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c': {
        address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
        name: 'Wrapped BNB',
        symbol: 'WBNB',
        decimals: 18,
        totalSupply: '0'
    },

    // ETH - Binance-Peg Ethereum Token
    '0x2170ed0880ac9a755fd29b2688956bd959f933f8': {
        address: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8',
        name: 'Binance-Peg Ethereum Token',
        symbol: 'ETH',
        decimals: 18,
        totalSupply: '0'
    },

    // BTCB - Binance-Peg Bitcoin Token
    '0x7130d2a12b9bcbfae4f2634d864a1ee1ce3ead9c': {
        address: '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c',
        name: 'Binance-Peg Bitcoin Token',
        symbol: 'BTCB',
        decimals: 18,
        totalSupply: '0'
    },

    // DAI - Binance-Peg Dai Token
    '0x1af3f329e8be154074d8769d1ffa4ee058b1dbc3': {
        address: '0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3',
        name: 'Binance-Peg Dai Token',
        symbol: 'DAI',
        decimals: 18,
        totalSupply: '0'
    },

    // DOT - Binance-Peg Polkadot Token
    '0x7083609fce4d1d8dc0c979aab8c869ea2c873402': {
        address: '0x7083609fCE4d1d8Dc0C979AAb8c869Ea2C873402',
        name: 'Binance-Peg Polkadot Token',
        symbol: 'DOT',
        decimals: 18,
        totalSupply: '0'
    },

    // XRP - Binance-Peg XRP Token
    '0x1d2f0da169ceb9fc7b3144628db156f3f6c60dbe': {
        address: '0x1D2F0da169ceB9fC7B3144628dB156f3F6c60dBE',
        name: 'Binance-Peg XRP Token',
        symbol: 'XRP',
        decimals: 18,
        totalSupply: '0'
    }
};

/**
 * List of stablecoin addresses (lowercase)
 */
export const STABLECOINS = [
    '0xe9e7cea3dedca5984780bafc599bd69add087d56', // BUSD
    '0x55d398326f99059ff775485246999027b3197955', // USDT
    '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d', // USDC
    '0x1af3f329e8be154074d8769d1ffa4ee058b1dbc3', // DAI
];