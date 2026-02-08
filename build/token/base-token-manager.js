import { EventEmitter } from 'events';
import logger from '../utils/logger.js';
export class BaseTokenManager extends EventEmitter {
    constructor(config) {
        super();
        this.config = config;
        this.service = config.service;
        this.tokenPath = config.tokenPath;
    }
    async getHealthStatus() {
        try {
            const validationResult = await this.validateToken();
            return {
                isValid: validationResult.isValid,
                refreshTokenValid: true, // Will be updated by specific implementations
                expiresIn: validationResult.expiresIn,
                error: validationResult.error
            };
        }
        catch (error) {
            logger.error(`Failed to get health status for ${this.service}`, { error });
            return {
                isValid: false,
                refreshTokenValid: false,
                error: error
            };
        }
    }
    isTokenWarningThreshold(expiresIn) {
        return expiresIn <= this.config.warningThreshold;
    }
    isTokenCriticalThreshold(expiresIn) {
        return expiresIn <= this.config.criticalThreshold;
    }
}
//# sourceMappingURL=base-token-manager.js.map