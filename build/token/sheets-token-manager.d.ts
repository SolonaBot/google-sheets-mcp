import type { TokenManagerConfig, TokenValidationResult, TokenRefreshResult, TokenHealthStatus, OAuth2Client, TokenManager } from '../types/token-manager';
import { EventEmitter } from 'events';
export declare class SheetsTokenManager extends EventEmitter implements TokenManager {
    private oauth2Client;
    private config;
    private lastRefreshAttempt?;
    private lastRefreshSuccess?;
    private errorCount;
    constructor(config: TokenManagerConfig);
    private initializeOAuthClient;
    private loadTokens;
    private saveTokens;
    getOAuth2Client(): Promise<OAuth2Client>;
    validateToken(): Promise<TokenValidationResult>;
    refreshToken(): Promise<TokenRefreshResult>;
    getHealthStatus(): Promise<TokenHealthStatus>;
}
