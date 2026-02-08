export interface TokenManager {
    service: string;
    validateToken(): Promise<TokenValidationResult>;
    refreshToken(): Promise<TokenRefreshResult>;
    getHealthStatus(): Promise<TokenHealthStatus>;
    on(event: string, listener: (...args: any[]) => void): this;
    once(event: string, listener: (...args: any[]) => void): this;
    emit(event: string, ...args: any[]): boolean;
}
export interface TokenManagerConfig {
    service: string;
    tokenPath: string;
    oauthKeysPath?: string;
    warningThreshold: number;
    criticalThreshold: number;
    maxRetryAttempts: number;
    retryDelay: number;
}
export interface TokenStatus {
    isValid: boolean;
    refreshTokenValid: boolean;
    expiresIn?: number;
    error?: Error;
    lastRefreshAttempt?: number;
    lastRefreshSuccess?: boolean;
    errorCount?: number;
}
export interface TokenRefreshResult {
    success: boolean;
    newTokens?: any;
    error?: Error;
}
export interface TokenValidationResult {
    isValid: boolean;
    expiresIn?: number;
    error?: Error;
}
export interface TokenHealthStatus {
    isValid: boolean;
    refreshTokenValid: boolean;
    expiresIn?: number;
    error?: Error;
    lastRefreshAttempt?: number;
    lastRefreshSuccess?: boolean;
    errorCount?: number;
}
export interface TokenInfo {
    access_token: string;
    refresh_token: string;
    scope: string[];
    token_type: string;
    expiry_date: number;
}
export interface TokenManagerEvents {
    'token.refresh': (service: string, result: TokenRefreshResult) => void;
    'token.expired': (service: string) => void;
    'token.warning': (service: string, expiresIn: number) => void;
    'token.error': (service: string, error: Error) => void;
}
