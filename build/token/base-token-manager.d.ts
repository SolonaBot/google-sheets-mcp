import { EventEmitter } from 'events';
import { TokenManager, TokenManagerConfig, TokenHealthStatus, TokenValidationResult } from '../interfaces/token-manager.js';
export declare abstract class BaseTokenManager extends EventEmitter implements TokenManager {
    protected readonly config: TokenManagerConfig;
    readonly service: string;
    protected readonly tokenPath: string;
    constructor(config: TokenManagerConfig);
    abstract validateToken(): Promise<TokenValidationResult>;
    abstract refreshToken(): Promise<{
        success: boolean;
        newTokens?: any;
        error?: Error;
    }>;
    getHealthStatus(): Promise<TokenHealthStatus>;
    protected isTokenWarningThreshold(expiresIn: number): boolean;
    protected isTokenCriticalThreshold(expiresIn: number): boolean;
}
