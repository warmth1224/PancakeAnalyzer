"use client";

import { PoolData as PoolDataType } from "../types";
import {
  Droplets,
  TrendingUp,
  ExternalLink,
  Filter,
  ArrowUpDown,
  Layers,
} from "lucide-react";
import { useState } from "react";

interface PoolDataProps {
  pools: PoolDataType[];
  totalLiquidity: number;
}

export default function PoolData({ pools, totalLiquidity }: PoolDataProps) {
  const [versionFilter, setVersionFilter] = useState<"all" | "v2" | "v3">(
    "all"
  );

  const formatNumber = (num: number | string, decimals: number = 2): string => {
    const value = typeof num === "string" ? parseFloat(num) : num;
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(decimals)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(decimals)}K`;
    }
    return value.toFixed(decimals);
  };

  const getBscScanUrl = (address: string) => {
    return `https://bscscan.com/address/${address}`;
  };

  // Format fee percentage for V3 pools
  const formatFee = (fee?: number): string => {
    if (!fee) return "";
    return `${fee / 10000}%`;
  };

  // Filter pools by version
  const filteredPools = pools.filter((pool) => {
    if (versionFilter === "all") return true;
    return pool.version === versionFilter;
  });

  // Count pools by version
  const v2PoolCount = pools.filter((p) => p.version === "v2").length;
  const v3PoolCount = pools.filter((p) => p.version === "v3").length;

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <div className="bg-gradient-to-br from-pancake-500 to-pancake-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <Droplets className="w-8 h-8" />
          <h2 className="text-2xl font-bold">Liquidity Overview</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-pancake-100 text-sm mb-1">Total Liquidity</p>
            <p className="text-3xl font-bold">
              ${totalLiquidity > 0 ? formatNumber(totalLiquidity) : "N/A"}
            </p>
          </div>
          <div>
            <p className="text-pancake-100 text-sm mb-1">Active Pools</p>
            <p className="text-3xl font-bold">{pools.length}</p>
          </div>
          <div>
            <p className="text-pancake-100 text-sm mb-1">Pool Versions</p>
            <div className="flex gap-2 items-center">
              <span className="bg-white/20 px-2 py-1 rounded text-sm">
                V2: {v2PoolCount}
              </span>
              <span className="bg-white/20 px-2 py-1 rounded text-sm">
                V3: {v3PoolCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Sorting */}
      <div className="flex flex-wrap gap-4 items-center justify-between bg-white p-4 rounded-lg border border-gray-200">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filter:</span>
          <div className="flex gap-1">
            <button
              onClick={() => setVersionFilter("all")}
              className={`px-3 py-1 text-sm rounded-md ${
                versionFilter === "all"
                  ? "bg-pancake-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setVersionFilter("v2")}
              className={`px-3 py-1 text-sm rounded-md ${
                versionFilter === "v2"
                  ? "bg-pancake-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              V2
            </button>
            <button
              onClick={() => setVersionFilter("v3")}
              className={`px-3 py-1 text-sm rounded-md ${
                versionFilter === "v3"
                  ? "bg-pancake-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              V3
            </button>
          </div>
        </div>
      </div>

      {/* Pools List */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <TrendingUp className="w-6 h-6" />
          Trading Pools
          <span className="text-sm font-normal text-gray-500 ml-2">
            Showing {filteredPools.length} of {pools.length} pools
          </span>
        </h3>

        {filteredPools.length === 0 && (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <p className="text-gray-500">No pools match your filter criteria</p>
          </div>
        )}

        {filteredPools.map((pool, index) => (
          <div
            key={pool.pairAddress}
            className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow animate-fade-in"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <h4 className="text-lg font-bold text-gray-800">
                    {pool.token0Symbol} / {pool.token1Symbol}
                  </h4>
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full ${
                      pool.version === "v3"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {pool.version.toUpperCase()}
                    {pool.version === "v3" &&
                      pool.fee &&
                      ` - ${formatFee(pool.fee)}`}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <a
                    href={getBscScanUrl(pool.pairAddress)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-500 hover:text-pancake-600 flex items-center gap-1"
                  >
                    {pool.pairAddress.slice(0, 6)}...
                    {pool.pairAddress.slice(-4)}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
              {pool.liquidityUSD && (
                <div className="text-right">
                  <p className="text-xl font-bold text-pancake-600">
                    ${formatNumber(pool.liquidityUSD)}
                  </p>
                  <p className="text-xs text-gray-500">Liquidity</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">
                  {pool.token0Symbol} Reserve
                </p>
                <p className="text-lg font-semibold text-gray-800">
                  {formatNumber(pool.reserve0, 4)}
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">
                  {pool.token1Symbol} Reserve
                </p>
                <p className="text-lg font-semibold text-gray-800">
                  {formatNumber(pool.reserve1, 4)}
                </p>
              </div>
            </div>

            {pool.token0Price && pool.token1Price && (
              <div className="flex justify-between mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  1 {pool.token0Symbol} = {pool.token0Price.toFixed(6)}{" "}
                  {pool.token1Symbol}
                </p>
                <p className="text-sm text-gray-600">
                  1 {pool.token1Symbol} = {pool.token1Price.toFixed(6)}{" "}
                  {pool.token0Symbol}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
