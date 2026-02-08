import { promises as fsPromises } from 'fs';
import testSetup from '../test/setup';
import { SheetsApi } from './sheets-api';
import { jest, describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { google } from 'googleapis';

// Mock the googleapis
jest.mock('googleapis', () => {
  const mockSheets = {
    spreadsheets: {
      create: jest.fn(),
      get: jest.fn(),
      batchUpdate: jest.fn(),
      values: {
        get: jest.fn(),
        batchGet: jest.fn(),
        update: jest.fn(),
        batchUpdate: jest.fn(),
        clear: jest.fn(),
        batchClear: jest.fn()
      }
    }
  };

  const sheetsFactory = jest.fn((version) => {
    if (version === 'v4') {
      return mockSheets;
    }
    throw new Error(`Unsupported version: ${version}`);
  });
  sheetsFactory.mockSheets = mockSheets;
  return {
    google: {
      sheets: sheetsFactory
    }
  };
});

describe('SheetsApi', () => {
  let api: any;
  const mockSpreadsheet = {
    spreadsheetId: 'test-spreadsheet-id',
    properties: { title: 'Test Spreadsheet' }
  };

  beforeEach(async () => {
    await testSetup.setupTestEnvironment();

    // Create test OAuth keys
    await fsPromises.writeFile(testSetup.TEST_CONFIG.oauthKeysPath, JSON.stringify({
      web: {
        client_id: 'test-client-id',
        project_id: 'test-project',
        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
        token_uri: 'https://oauth2.googleapis.com/token',
        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
        client_secret: 'test-client-secret',
        redirect_uris: ['http://localhost:3000/oauth2callback']
      }
    }));

    const initialTokens = {
      access_token: 'test-access-token',
      refresh_token: 'test-refresh-token',
      expiry_date: Date.now() + 7200000,
      token_type: 'Bearer',
      scope: ['https://www.googleapis.com/auth/spreadsheets']
    };

    await fsPromises.writeFile(testSetup.TEST_CONFIG.tokenPath, JSON.stringify(initialTokens));

    api = new SheetsApi(testSetup.TEST_CONFIG);
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await testSetup.cleanupTestEnvironment();
  });

  it('should create spreadsheet successfully', async () => {
    const { google } = await import('googleapis');
    const sheets = google.sheets.mockSheets;
    sheets.spreadsheets.create.mockResolvedValueOnce({
      data: mockSpreadsheet
    });

    const result = await api.createSpreadsheet({
      title: 'Test Spreadsheet'
    });

    expect(result).toEqual(mockSpreadsheet);
    expect(sheets.spreadsheets.create).toHaveBeenCalled();
  });

  it('should update sheet data successfully', async () => {
    const { google } = await import('googleapis');
    const sheets = google.sheets.mockSheets;
    sheets.spreadsheets.values.update.mockResolvedValueOnce({
      data: { updatedCells: 4 }
    });

    await api.updateSheetData({
      spreadsheetId: 'test-spreadsheet-id',
      range: 'Sheet1!A1:B2',
      values: [['1', '2'], ['3', '4']]
    });

    expect(sheets.spreadsheets.values.update).toHaveBeenCalled();
  });

  it('should batch update successfully', async () => {
    const { google } = await import('googleapis');
    const sheets = google.sheets.mockSheets;
    const mockResponse = {
      spreadsheetId: 'test-spreadsheet-id',
      replies: []
    };

    sheets.spreadsheets.batchUpdate.mockResolvedValueOnce({
      data: mockResponse
    });

    const result = await api.batchUpdate({
      spreadsheetId: 'test-spreadsheet-id',
      requests: []
    });

    expect(result).toEqual(mockResponse);
    expect(sheets.spreadsheets.batchUpdate).toHaveBeenCalled();
  });

  it('should get sheet data successfully', async () => {
    const { google } = await import('googleapis');
    const sheets = google.sheets.mockSheets;
    sheets.spreadsheets.get.mockResolvedValueOnce({
      data: mockSpreadsheet
    });

    const result = await api.getSheetData({
      spreadsheetId: 'test-spreadsheet-id'
    });

    expect(result).toEqual(mockSpreadsheet);
    expect(sheets.spreadsheets.get).toHaveBeenCalled();
  });

  it('should get values successfully', async () => {
    const { google } = await import('googleapis');
    const sheets = google.sheets.mockSheets;
    const mockValues = [['1', '2'], ['3', '4']];

    sheets.spreadsheets.values.get.mockResolvedValueOnce({
      data: { values: mockValues }
    });

    const result = await api.getValues({
      spreadsheetId: 'test-spreadsheet-id',
      range: 'Sheet1!A1:B2'
    });

    expect(result).toEqual(mockValues);
    expect(sheets.spreadsheets.values.get).toHaveBeenCalled();
  });

  it('should batch get values successfully', async () => {
    const { google } = await import('googleapis');
    const sheets = google.sheets.mockSheets;
    const mockResponse = {
      valueRanges: [
        { range: 'Sheet1!A1:B2', values: [['1', '2'], ['3', '4']] }
      ]
    };

    sheets.spreadsheets.values.batchGet.mockResolvedValueOnce({
      data: mockResponse
    });

    const result = await api.batchGetValues({
      spreadsheetId: 'test-spreadsheet-id',
      ranges: ['Sheet1!A1:B2']
    });

    expect(result.valueRanges).toHaveLength(1);
    expect(sheets.spreadsheets.values.batchGet).toHaveBeenCalled();
  });

  it('should batch update values successfully', async () => {
    const { google } = await import('googleapis');
    const sheets = google.sheets.mockSheets;
    const mockResponse = {
      spreadsheetId: 'test-spreadsheet-id',
      totalUpdatedRows: 2,
      totalUpdatedColumns: 2,
      totalUpdatedCells: 4,
      responses: [{
        spreadsheetId: 'test-spreadsheet-id',
        updatedRange: 'Sheet1!A1:B2',
        updatedRows: 2,
        updatedColumns: 2,
        updatedCells: 4
      }]
    };

    sheets.spreadsheets.values.batchUpdate.mockResolvedValueOnce({
      data: mockResponse
    });

    const result = await api.batchUpdateValues({
      spreadsheetId: 'test-spreadsheet-id',
      data: [{
        range: 'Sheet1!A1:B2',
        values: [['1', '2'], ['3', '4']]
      }]
    });

    expect(result.responses).toHaveLength(1);
    expect(sheets.spreadsheets.values.batchUpdate).toHaveBeenCalled();
  });

  it('should clear values successfully', async () => {
    const { google } = await import('googleapis');
    const sheets = google.sheets.mockSheets;
    sheets.spreadsheets.values.clear.mockResolvedValueOnce({});

    await api.clearValues({
      spreadsheetId: 'test-spreadsheet-id',
      range: 'Sheet1!A1:B2'
    });

    expect(sheets.spreadsheets.values.clear).toHaveBeenCalled();
  });

  it('should batch clear values successfully', async () => {
    const { google } = await import('googleapis');
    const sheets = google.sheets.mockSheets;
    sheets.spreadsheets.values.batchClear.mockResolvedValueOnce({});

    await api.batchClearValues({
      spreadsheetId: 'test-spreadsheet-id',
      ranges: ['Sheet1!A1:B2']
    });

    expect(sheets.spreadsheets.values.batchClear).toHaveBeenCalled();
  });

  it('should get health status successfully', async () => {
    const { google } = await import('googleapis');
    const sheets = google.sheets.mockSheets;
    const status = await api.getHealthStatus();
    
    expect(status).toEqual(expect.objectContaining({
      isValid: true,
      refreshTokenValid: true,
      errorCount: 0
    }));
  });
});