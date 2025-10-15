"use client";

import { useState } from "react";
import { Search, Loader2, Info, History, Star } from "lucide-react";

interface AnalyzerFormProps {
  onAnalyze: (address: string) => void;
  loading: boolean;
}

const EXAMPLE_TOKENS = [
  {
    name: "CAKE",
    address: "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82",
    description: "PancakeSwap Token",
  },
  {
    name: "BUSD",
    address: "0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56",
    description: "Binance USD Stablecoin",
  },
  {
    name: "USDT",
    address: "0x55d398326f99059fF775485246999027B3197955",
    description: "Tether USD Stablecoin",
  },
  {
    name: "WBNB",
    address: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
    description: "Wrapped BNB",
  },
  {
    name: "ETH",
    address: "0x2170Ed0880ac9A755fd29B2688956BD959F933F8",
    description: "Binance-Peg Ethereum Token",
  },
];

export default function AnalyzerForm({
  onAnalyze,
  loading,
}: AnalyzerFormProps) {
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!address.trim()) {
      setError("Please enter a token address");
      return;
    }

    if (!address.match(/^0x[a-fA-F0-9]{40}$/)) {
      setError("Invalid address format");
      return;
    }

    // Save to recent searches
    const normalizedAddress = address.trim().toLowerCase();

    onAnalyze(normalizedAddress);
  };

  const handleTokenClick = (tokenAddress: string) => {
    setAddress(tokenAddress);
    setError("");
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Intro Card */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="token-address"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Token Contract Address
          </label>
          <div className="relative">
            <input
              id="token-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="0x..."
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pancake-500 focus:border-transparent outline-none transition-all"
              disabled={loading}
            />
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-pancake-500 to-pancake-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-pancake-600 hover:to-pancake-700 focus:outline-none focus:ring-2 focus:ring-pancake-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Analyze Token
            </>
          )}
        </button>
      </form>

      {/* Popular Tokens */}
      <div className="mt-8">
        <div className="flex items-center gap-2 mb-3">
          <Star className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-medium text-gray-700">Popular Tokens</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {EXAMPLE_TOKENS.map((token) => (
            <button
              key={token.address}
              onClick={() => handleTokenClick(token.address)}
              disabled={loading}
              className="flex flex-col items-start p-3 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50 hover:border-pancake-500 focus:outline-none focus:ring-2 focus:ring-pancake-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <span className="font-medium text-gray-800">{token.name}</span>
              <span className="text-xs text-gray-500 mt-1">
                {token.description}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
