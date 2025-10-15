"use client";

import { AIAnalysis as AIAnalysisType } from "../types";
import {
  Brain,
  AlertTriangle,
  TrendingUp,
  Lightbulb,
  Award,
} from "lucide-react";

interface AIAnalysisProps {
  analysis: AIAnalysisType;
}

export default function AIAnalysis({ analysis }: AIAnalysisProps) {
  const getHealthColor = (health: AIAnalysisType["liquidityHealth"]) => {
    switch (health) {
      case "Excellent":
        return "bg-green-100 text-green-800 border-green-300";
      case "Good":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "Fair":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "Poor":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "Critical":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-blue-600";
    if (score >= 40) return "text-yellow-600";
    if (score >= 20) return "text-orange-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <Brain className="w-8 h-8" />
          <h2 className="text-2xl font-bold">AI Analysis</h2>
        </div>
        <p className="text-purple-100 leading-relaxed">{analysis.summary}</p>
      </div>

      {/* Health & Score */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-2">Liquidity Health</p>
          <div
            className={`inline-block px-4 py-2 rounded-lg border-2 font-bold text-lg ${getHealthColor(
              analysis.liquidityHealth
            )}`}
          >
            {analysis.liquidityHealth}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-2">Overall Score</p>
          <div className="flex items-center gap-3">
            <Award className={`w-8 h-8 ${getScoreColor(analysis.score)}`} />
            <span
              className={`text-4xl font-bold ${getScoreColor(analysis.score)}`}
            >
              {analysis.score}/100
            </span>
          </div>
        </div>
      </div>

      {/* Risks */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-6 h-6 text-red-600" />
          <h3 className="text-xl font-bold text-gray-800">Risks</h3>
        </div>
        <ul className="space-y-2">
          {analysis.risks.map((risk, index) => (
            <li key={index} className="flex items-start gap-3">
              <span className="text-red-600 mt-1">•</span>
              <span className="text-gray-700">{risk}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Opportunities */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-6 h-6 text-green-600" />
          <h3 className="text-xl font-bold text-gray-800">Opportunities</h3>
        </div>
        <ul className="space-y-2">
          {analysis.opportunities.map((opportunity, index) => (
            <li key={index} className="flex items-start gap-3">
              <span className="text-green-600 mt-1">•</span>
              <span className="text-gray-700">{opportunity}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-6 h-6 text-yellow-600" />
          <h3 className="text-xl font-bold text-gray-800">Recommendations</h3>
        </div>
        <ul className="space-y-2">
          {analysis.recommendations.map((recommendation, index) => (
            <li key={index} className="flex items-start gap-3">
              <span className="text-yellow-600 mt-1">•</span>
              <span className="text-gray-700">{recommendation}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
