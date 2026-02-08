import { EventEmitter } from 'events';
import {
  TokenManager,
  TokenManagerConfig,
  TokenHealthStatus,
  TokenValidationResult
} from '../interfaces/token-manager.js';
import logger from '../utils/logger.js';

export abstract class BaseTokenManager extends EventEmitter implements TokenManager {
  protected readonly config: TokenManagerConfig;
  readonly service: string;
  protected readonly tokenPath: string;

  constructor(config: TokenManagerConfig) {
    super();
    this.config = config;
    this.service = config.service;
    this.tokenPath = config.tokenPath;
  }

  abstract validateToken(): Promise<TokenValidationResult>;
  abstract refreshToken(): Promise<{success: boolean; newTokens?: any; error?: Error}>;

  async getHealthStatus(): Promise<TokenHealthStatus> {
    try {
      const validationResult = await this.validateToken();
      
      return {
        isValid: validationResult.isValid,
        refreshTokenValid: true, // Will be updated by specific implementations
        expiresIn: validationResult.expiresIn,
        error: validationResult.error
      };
    } catch (error) {
      logger.error(`Failed to get health status for ${this.service}`, { error });
      return {
        isValid: false,
        refreshTokenValid: false,
        error: error as Error
      };
    }
  }

  protected isTokenWarningThreshold(expiresIn: number): boolean {
    return expiresIn <= this.config.warningThreshold;
  }

  protected isTokenCriticalThreshold(expiresIn: number): boolean {
    return expiresIn <= this.config.criticalThreshold;
  }
}