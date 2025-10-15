import axios, { AxiosInstance } from 'axios';
import { ApiResponse, AnalysisResult, TokenInfo } from '../types';

class ApiService {
    private client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
            timeout: 300000, // 5 minutes - allows for longer analysis with multiple pools
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }

    /**
     * Health check
     */
    async healthCheck(): Promise<boolean> {
        try {
            const response = await this.client.get<ApiResponse>('/api/health');
            return response.data.success;
        } catch (error) {
            return false;
        }
    }

    /**
     * Analyze token
     */
    async analyzeToken(tokenAddress: string): Promise<AnalysisResult> {
        try {
            const response = await this.client.post<ApiResponse<AnalysisResult>>(
                '/api/analyze',
                { tokenAddress }
            );

            if (!response.data.success || !response.data.data) {
                throw new Error(response.data.error || 'Analysis failed');
            }

            return response.data.data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.data?.error) {
                throw new Error(error.response.data.error);
            }
            throw error;
        }
    }

    /**
     * Get token info
     */
    async getTokenInfo(tokenAddress: string): Promise<TokenInfo> {
        try {
            const response = await this.client.get<ApiResponse<TokenInfo>>(
                `/api/token/${tokenAddress}`
            );

            if (!response.data.success || !response.data.data) {
                throw new Error(response.data.error || 'Failed to fetch token info');
            }

            return response.data.data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.data?.error) {
                throw new Error(error.response.data.error);
            }
            throw error;
        }
    }
}

export default new ApiService();