import { promises as fs } from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

export interface TestConfig {
  service: string;
  tokenPath: string;
  oauthKeysPath: string;
  warningThreshold: number;
  criticalThreshold: number;
}

const testDirname = path.join(process.cwd(), 'src', 'test');
export const TEST_FIXTURES_DIR = path.join(testDirname, '../../test/fixtures');

export async function setupTestEnvironment(): Promise<void> {
  try {
    await fs.rm(TEST_FIXTURES_DIR, { recursive: true, force: true });
  } catch (error) {
    // Ignore errors if directory doesn't exist
  }
  await fs.mkdir(TEST_FIXTURES_DIR, { recursive: true });
}

export async function cleanupTestEnvironment(): Promise<void> {
  try {
    await fs.rm(TEST_FIXTURES_DIR, { recursive: true, force: true });
  } catch (error) {
    // Ignore errors if directory doesn't exist
  }
}

export const TEST_CONFIG: TestConfig = {
  service: 'sheets',
  tokenPath: path.join(TEST_FIXTURES_DIR, 'sheets-tokens.json'),
  oauthKeysPath: path.join(TEST_FIXTURES_DIR, 'sheets-oauth.keys.json'),
  warningThreshold: 3600000, // 1 hour
  criticalThreshold: 900000  // 15 minutes
};

export default {
  setupTestEnvironment,
  cleanupTestEnvironment,
  TEST_CONFIG,
  TEST_FIXTURES_DIR
};