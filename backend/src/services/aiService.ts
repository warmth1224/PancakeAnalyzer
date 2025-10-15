import OpenAI from 'openai';
import config from '../config';
import { AIAnalysis, PoolData, TokenInfo } from '../types';

class AIService {
    private openai: OpenAI | null = null;

    constructor() {
        if (config.openaiApiKey) {
            this.openai = new OpenAI({
                apiKey: config.openaiApiKey,
            });
        } else {
            console.warn('OpenAI API key not configured. AI analysis will use fallback.');
        }
    }

    /**
     * Analyze liquidity pools using AI
     */
    async analyzeLiquidity(
        tokenInfo: TokenInfo,
        pools: PoolData[],
        totalLiquidityUSD: number
    ): Promise<AIAnalysis> {
        if (!this.openai) {
            return this.getFallbackAnalysis(tokenInfo, pools, totalLiquidityUSD);
        }

        try {
            const prompt = this.buildAnalysisPrompt(tokenInfo, pools, totalLiquidityUSD);

            const completion = await this.openai.responses.create({
                model: config.aiModel,
                input: [
                    {
                        role: 'system',
                        content: `You are a DeFi liquidity analyst specializing in PancakeSwap and automated market makers (AMMs). 
            Analyze liquidity data and provide insights on trading risks, opportunities, and recommendations. 
            Be concise, specific, and actionable. Focus on practical trading implications.`,
                    },
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
            });

            const response = completion.output_text;

            if (!response) {
                throw new Error('No response from AI');
            }

            return this.parseAIResponse(response, totalLiquidityUSD);
        } catch (error) {
            console.error('AI analysis failed:', error);
            return this.getFallbackAnalysis(tokenInfo, pools, totalLiquidityUSD);
        }
    }

    /**
     * Build the analysis prompt
     */
    private buildAnalysisPrompt(
        tokenInfo: TokenInfo,
        pools: PoolData[],
        totalLiquidityUSD: number
    ): string {
        const poolsSummary = pools.map((pool, index) => {
            return `Pool ${index + 1}: ${pool.token0Symbol}/${pool.token1Symbol}
      - Pair Address: ${pool.pairAddress}
      - ${pool.token0Symbol} Reserve: ${parseFloat(pool.reserve0).toLocaleString()}
      - ${pool.token1Symbol} Reserve: ${parseFloat(pool.reserve1).toLocaleString()}
      - Estimated Liquidity: ${pool.liquidityUSD ? `$${pool.liquidityUSD.toLocaleString()}` : 'Unknown'}
      - Price: 1 ${pool.token0Symbol} = ${pool.token0Price?.toFixed(6)} ${pool.token1Symbol}`;
        }).join('\n\n');

        return `Analyze the following PancakeSwap liquidity data for token ${tokenInfo.symbol} (${tokenInfo.name}):

Token Address: ${tokenInfo.address}
Total Pools: ${pools.length}
Total Liquidity (USD): $${totalLiquidityUSD.toLocaleString()}

Pool Details:
${poolsSummary}

Please provide a structured analysis in the following format:

SUMMARY: (2-3 sentences overview of the liquidity situation)

LIQUIDITY_HEALTH: (Choose one: Excellent, Good, Fair, Poor, or Critical)

RISKS: (List 3-5 specific risks, one per line, starting with "- ")

OPPORTUNITIES: (List 2-4 opportunities, one per line, starting with "- ")

RECOMMENDATIONS: (List 3-5 actionable recommendations, one per line, starting with "- ")

SCORE: (Overall score from 0-100)`;
    }

    /**
     * Parse AI response into structured format
     */
    private parseAIResponse(response: string, totalLiquidityUSD: number): AIAnalysis {
        const lines = response.split('\n').filter(line => line.trim());

        let summary = '';
        let liquidityHealth: AIAnalysis['liquidityHealth'] = 'Fair';
        const risks: string[] = [];
        const opportunities: string[] = [];
        const recommendations: string[] = [];
        let score = 50;

        let currentSection = '';

        for (const line of lines) {
            const trimmedLine = line.trim();

            if (trimmedLine.startsWith('SUMMARY:')) {
                currentSection = 'summary';
                summary = trimmedLine.replace('SUMMARY:', '').trim();
            } else if (trimmedLine.startsWith('LIQUIDITY_HEALTH:')) {
                const health = trimmedLine.replace('LIQUIDITY_HEALTH:', '').trim();
                if (['Excellent', 'Good', 'Fair', 'Poor', 'Critical'].includes(health)) {
                    liquidityHealth = health as AIAnalysis['liquidityHealth'];
                }
                currentSection = '';
            } else if (trimmedLine.startsWith('RISKS:')) {
                currentSection = 'risks';
            } else if (trimmedLine.startsWith('OPPORTUNITIES:')) {
                currentSection = 'opportunities';
            } else if (trimmedLine.startsWith('RECOMMENDATIONS:')) {
                currentSection = 'recommendations';
            } else if (trimmedLine.startsWith('SCORE:')) {
                const scoreMatch = trimmedLine.match(/\d+/);
                if (scoreMatch) {
                    score = parseInt(scoreMatch[0], 10);
                }
                currentSection = '';
            } else if (trimmedLine.startsWith('-')) {
                const content = trimmedLine.substring(1).trim();
                if (currentSection === 'risks') {
                    risks.push(content);
                } else if (currentSection === 'opportunities') {
                    opportunities.push(content);
                } else if (currentSection === 'recommendations') {
                    recommendations.push(content);
                }
            } else if (currentSection === 'summary' && trimmedLine) {
                summary += ' ' + trimmedLine;
            }
        }

        return {
            summary: summary || 'Analysis completed.',
            liquidityHealth,
            risks: risks.length > 0 ? risks : ['No specific risks identified'],
            opportunities: opportunities.length > 0 ? opportunities : ['No specific opportunities identified'],
            recommendations: recommendations.length > 0 ? recommendations : ['Monitor liquidity levels regularly'],
            score: Math.max(0, Math.min(100, score)),
        };
    }

    /**
     * Fallback analysis when AI is not available
     */
    private getFallbackAnalysis(
        tokenInfo: TokenInfo,
        pools: PoolData[],
        totalLiquidityUSD: number
    ): AIAnalysis {
        const risks: string[] = [];
        const opportunities: string[] = [];
        const recommendations: string[] = [];
        let liquidityHealth: AIAnalysis['liquidityHealth'] = 'Fair';
        let score = 50;

        // Analyze liquidity
        if (totalLiquidityUSD < 1000) {
            liquidityHealth = 'Critical';
            score = 20;
            risks.push('Extremely low liquidity - very high slippage expected');
            risks.push('Difficult to execute large trades');
            recommendations.push('Avoid trading until liquidity improves');
        } else if (totalLiquidityUSD < 10000) {
            liquidityHealth = 'Poor';
            score = 35;
            risks.push('Low liquidity - high slippage on medium-sized trades');
            recommendations.push('Use limit orders and split large trades');
        } else if (totalLiquidityUSD < 100000) {
            liquidityHealth = 'Fair';
            score = 55;
            risks.push('Moderate liquidity - some slippage expected');
            opportunities.push('Potential for growth as liquidity increases');
            recommendations.push('Monitor liquidity trends before large trades');
        } else if (totalLiquidityUSD < 1000000) {
            liquidityHealth = 'Good';
            score = 75;
            opportunities.push('Healthy liquidity for most trading activities');
            opportunities.push('Multiple trading pairs available');
            recommendations.push('Good conditions for regular trading');
        } else {
            liquidityHealth = 'Excellent';
            score = 90;
            opportunities.push('Excellent liquidity for large trades');
            opportunities.push('Low slippage expected');
            recommendations.push('Favorable conditions for all trade sizes');
        }

        // Pool diversity analysis
        if (pools.length === 1) {
            risks.push('Single trading pair - limited options');
            recommendations.push('Consider waiting for more trading pairs');
        } else if (pools.length >= 3) {
            opportunities.push(`Multiple trading pairs (${pools.length}) provide flexibility`);
        }

        // Concentration risk
        const largestPool = pools.reduce((max, pool) =>
            (pool.liquidityUSD || 0) > (max.liquidityUSD || 0) ? pool : max
            , pools[0]);

        if (largestPool && largestPool.liquidityUSD) {
            const concentration = (largestPool.liquidityUSD / totalLiquidityUSD) * 100;
            if (concentration > 90) {
                risks.push('Liquidity concentrated in single pool');
            }
        }

        // General recommendations
        recommendations.push('Always check slippage before trading');
        recommendations.push('Use price impact warnings');

        const summary = `Token ${tokenInfo.symbol} has ${liquidityHealth.toLowerCase()} liquidity with $${totalLiquidityUSD.toLocaleString()} across ${pools.length} pool(s). ${liquidityHealth === 'Excellent' || liquidityHealth === 'Good'
            ? 'Trading conditions are favorable.'
            : 'Exercise caution when trading.'
            }`;

        return {
            summary,
            liquidityHealth,
            risks,
            opportunities,
            recommendations,
            score,
        };
    }
}

export default new AIService();