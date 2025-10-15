"use client";

import { useState } from "react";
import { AnalysisResult } from "../types";
import apiService from "../services/api";
import AnalyzerForm from "../components/AnalyzerForm";
import TokenInfo from "../components/TokenInfo";
import PoolData from "../components/PoolData";
import AIAnalysis from "../components/AIAnalysis";
import { AlertCircle, Github, Layers, Sparkles } from "lucide-react";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async (address: string) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await apiService.analyzeToken(address);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-pancake-500 to-pancake-600 rounded-xl flex items-center justify-center shadow-md">
                  <span className="text-2xl">🥞</span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    PancakeSwap Pool Analyzer
                  </h1>
                  <p className="mt-1 text-gray-600 flex items-center gap-2">
                    <span>AI-powered liquidity analysis</span>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full flex items-center gap-1">
                      <Layers className="w-3 h-3" />
                      V2 + V3
                    </span>
                  </p>
                </div>
              </div>
            </div>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              <Github className="w-5 h-5" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search Form */}
        <div className="mb-12">
          <AnalyzerForm onAnalyze={handleAnalyze} loading={loading} />
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 animate-fade-in">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-red-900 mb-1">Error</h3>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-8 animate-fade-in">
            {/* Results Header */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <h2 className="text-xl font-bold text-gray-800">
                    Analysis Results
                  </h2>
                </div>
                <div className="flex flex-wrap gap-4">
                  <div className="bg-gray-100 px-3 py-1.5 rounded-lg">
                    <span className="text-xs text-gray-500">Pools Found</span>
                    <p className="text-lg font-bold text-gray-800">
                      {result.pools.length}
                    </p>
                  </div>
                  <div className="bg-gray-100 px-3 py-1.5 rounded-lg">
                    <span className="text-xs text-gray-500">
                      Total Liquidity
                    </span>
                    <p className="text-lg font-bold text-gray-800">
                      $
                      {result.totalLiquidityUSD.toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </p>
                  </div>
                  <div className="bg-gray-100 px-3 py-1.5 rounded-lg">
                    <span className="text-xs text-gray-500">Health Score</span>
                    <p className="text-lg font-bold text-gray-800">
                      {result.analysis.score}/100
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Token Info */}
            <TokenInfo tokenInfo={result.tokenInfo} />

            {/* Responsive Layout - Column on mobile, side-by-side on larger screens */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* Pool Data - Takes 2/3 of the space on large screens */}
              <div className="xl:col-span-2">
                <PoolData
                  pools={result.pools}
                  totalLiquidity={result.totalLiquidityUSD}
                />
              </div>

              {/* AI Analysis - Takes 1/3 of the space on large screens */}
              <div className="xl:col-span-1">
                <AIAnalysis analysis={result.analysis} />
              </div>
            </div>

            {/* Timestamp */}
            <div className="text-center text-sm text-gray-500 bg-white rounded-lg border border-gray-200 p-3 shadow-sm">
              Analysis completed at{" "}
              {typeof window !== "undefined"
                ? new Date(result.timestamp).toLocaleString()
                : new Date(result.timestamp).toISOString()}
            </div>
          </div>
        )}

        {/* Info Section */}
        {!result && !loading && !error && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg border border-gray-200 p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-pancake-500" />
                How It Works
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 rounded-lg p-6 border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-pancake-100 rounded-full flex items-center justify-center mb-4">
                    <span className="text-xl font-bold text-pancake-600">
                      1
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">
                    Enter Token Address
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Paste any BEP-20 token contract address from Binance Smart
                    Chain
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-6 border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-pancake-100 rounded-full flex items-center justify-center mb-4">
                    <span className="text-xl font-bold text-pancake-600">
                      2
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">
                    Fetch Pool Data
                  </h3>
                  <p className="text-gray-600 text-sm">
                    We scan PancakeSwap V2 and V3 to find all liquidity pools
                    for your token
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-6 border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-pancake-100 rounded-full flex items-center justify-center mb-4">
                    <span className="text-xl font-bold text-pancake-600">
                      3
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">AI Analysis</h3>
                  <p className="text-gray-600 text-sm">
                    Our AI analyzes liquidity health, identifies risks, and
                    provides recommendations
                  </p>
                </div>
              </div>

              <div className="mt-8 bg-blue-50 border border-blue-100 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Layers className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-sm font-medium text-blue-800 mb-1">
                      Now with PancakeSwap V3 Support!
                    </h3>
                    <p className="text-xs text-blue-600">
                      This analyzer now collects data from both PancakeSwap V2
                      and V3 pools, providing more comprehensive liquidity
                      analysis for any BEP-20 token.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-pancake-500 to-pancake-600 rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-sm">🥞</span>
              </div>
              <span className="font-medium text-gray-700">
                PancakeSwap Pool Analyzer
              </span>
            </div>
            <div className="text-center text-sm text-gray-600">
              Data from PancakeSwap V2 & V3 on Binance Smart Chain
            </div>
            <div className="flex gap-4">
              <a
                href="https://pancakeswap.finance"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-gray-600 hover:text-pancake-600 transition-colors"
              >
                PancakeSwap
              </a>
              <a
                href="https://bscscan.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-gray-600 hover:text-pancake-600 transition-colors"
              >
                BscScan
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
