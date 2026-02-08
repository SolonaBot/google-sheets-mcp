export interface TestConfig {
    service: string;
    tokenPath: string;
    oauthKeysPath: string;
    warningThreshold: number;
    criticalThreshold: number;
}
export declare const TEST_FIXTURES_DIR: string;
export declare function setupTestEnvironment(): Promise<void>;
export declare function cleanupTestEnvironment(): Promise<void>;
export declare const TEST_CONFIG: TestConfig;
declare const _default: {
    setupTestEnvironment: typeof setupTestEnvironment;
    cleanupTestEnvironment: typeof cleanupTestEnvironment;
    TEST_CONFIG: TestConfig;
    TEST_FIXTURES_DIR: string;
};
export default _default;
