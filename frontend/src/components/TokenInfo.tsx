"use client";

import { TokenInfo as TokenInfoType } from "../types";
import { Coins, ExternalLink, Copy, Check, PieChart } from "lucide-react";
import { useState } from "react";

interface TokenInfoProps {
  tokenInfo: TokenInfoType;
}

export default function TokenInfo({ tokenInfo }: TokenInfoProps) {
  const [copied, setCopied] = useState(false);

  const getBscScanUrl = (address: string) => {
    return `https://bscscan.com/token/${address}`;
  };

  const getPancakeSwapUrl = (address: string) => {
    return `https://pancakeswap.finance/swap?outputCurrency=${address}`;
  };

  const formatSupply = (supply: string | undefined) => {
    if (!supply) return "N/A";
    const num = parseFloat(supply);
    if (num >= 1000000000) {
      return `${(num / 1000000000).toFixed(2)}B`;
    }
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(2)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(2)}K`;
    }
    return num.toFixed(2);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-pancake-100 flex items-center justify-center">
          <Coins className="w-5 h-5 text-pancake-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">{tokenInfo.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-gray-500">{tokenInfo.symbol}</span>
            <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-600">
              BEP-20
            </span>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-500">Contract Address</span>
          <button
            onClick={() => copyToClipboard(tokenInfo.address)}
            className="text-xs text-pancake-600 hover:text-pancake-700 flex items-center gap-1"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Copy
              </>
            )}
          </button>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg break-all text-sm text-gray-700 font-mono">
          {tokenInfo.address}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <span className="text-xs text-gray-500 block mb-1">Decimals</span>
          <span className="text-lg font-semibold text-gray-800">
            {tokenInfo.decimals}
          </span>
        </div>

        {tokenInfo.totalSupply && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <span className="text-xs text-gray-500 block mb-1">
              Total Supply
            </span>
            <span className="text-lg font-semibold text-gray-800">
              {formatSupply(tokenInfo.totalSupply)}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-3 pt-3 border-t border-gray-200">
        <a
          href={getBscScanUrl(tokenInfo.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between text-gray-700 hover:text-pancake-600 transition-colors p-2 rounded-lg hover:bg-gray-50"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4" />
            <span>View on BscScan</span>
          </span>
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M8.59 16.59L13.17 12L8.59 7.41L10 6L16 12L10 18L8.59 16.59Z"
              fill="currentColor"
            />
          </svg>
        </a>

        <a
          href={getPancakeSwapUrl(tokenInfo.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between text-gray-700 hover:text-pancake-600 transition-colors p-2 rounded-lg hover:bg-gray-50"
        >
          <span className="flex items-center gap-2">
            <PieChart className="w-4 h-4" />
            <span>Trade on PancakeSwap</span>
          </span>
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M8.59 16.59L13.17 12L8.59 7.41L10 6L16 12L10 18L8.59 16.59Z"
              fill="currentColor"
            />
          </svg>
        </a>
      </div>
    </div>
  );
}
