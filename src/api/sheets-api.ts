import { google, sheets_v4 } from 'googleapis';
import { SheetsTokenManager } from '../token/sheets-token-manager';
import logger from '../utils/logger';
import type {
  SheetsApiConfig,
  CreateSpreadsheetInput,
  UpdateSheetDataInput,
  BatchUpdateInput,
  GetSheetDataInput,
  GetValuesInput,
  BatchGetValuesInput,
  BatchGetValuesResponse,
  BatchUpdateValuesInput,
  BatchUpdateValuesResponse,
  ClearValuesInput,
  BatchClearValuesInput
} from '../types/sheets-api';

export class SheetsApi {
  private sheets: sheets_v4.Sheets;
  private tokenManager: SheetsTokenManager;

  constructor(config: SheetsApiConfig) {
    this.tokenManager = new SheetsTokenManager({
      service: 'sheets',
      tokenPath: config.tokenPath,
      oauthKeysPath: config.oauthKeysPath,
      warningThreshold: config.warningThreshold || 3600000,  // 1 hour
      criticalThreshold: config.criticalThreshold || 900000   // 15 minutes
    });

    // Set up event handlers
    this.tokenManager.on('token.warning', (service: string, expiresIn: number) => {
      logger.warn(`Token for ${service} will expire in ${expiresIn}ms`);
    });

    this.tokenManager.on('token.critical', (service: string, expiresIn: number) => {
      logger.error(`Token for ${service} is critically close to expiry: ${expiresIn}ms`);
    });

    this.sheets = google.sheets('v4');
  }

  async createSpreadsheet(input: CreateSpreadsheetInput): Promise<sheets_v4.Schema$Spreadsheet> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.sheets.spreadsheets.create({
        auth,
        requestBody: {
          properties: {
            title: input.title
          },
          sheets: input.sheets?.map(sheet => ({
            properties: {
              title: sheet.title,
              gridProperties: sheet.gridProperties
            }
          }))
        }
      });

      return response.data;
    } catch (error) {
      logger.error('Failed to create spreadsheet', { error });
      throw error;
    }
  }

  async updateSheetData(input: UpdateSheetDataInput): Promise<void> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      await this.sheets.spreadsheets.values.update({
        auth,
        spreadsheetId: input.spreadsheetId,
        range: input.range,
        valueInputOption: input.valueInputOption || 'USER_ENTERED',
        requestBody: {
          values: input.values
        }
      });
    } catch (error) {
      logger.error('Failed to update sheet data', { error });
      throw error;
    }
  }

  async batchUpdate(input: BatchUpdateInput): Promise<sheets_v4.Schema$BatchUpdateSpreadsheetResponse> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.sheets.spreadsheets.batchUpdate({
        auth,
        spreadsheetId: input.spreadsheetId,
        requestBody: {
          requests: input.requests
        }
      });

      return response.data;
    } catch (error) {
      logger.error('Failed to perform batch update', { error });
      throw error;
    }
  }

  async getSheetData(input: GetSheetDataInput): Promise<sheets_v4.Schema$Spreadsheet> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.sheets.spreadsheets.get({
        auth,
        spreadsheetId: input.spreadsheetId,
        ranges: input.ranges,
        includeGridData: input.includeGridData
      });

      return response.data;
    } catch (error) {
      logger.error('Failed to get sheet data', { error });
      throw error;
    }
  }

  async getValues(input: GetValuesInput): Promise<any[][]> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.sheets.spreadsheets.values.get({
        auth,
        spreadsheetId: input.spreadsheetId,
        range: input.range,
        valueRenderOption: input.valueRenderOption,
        dateTimeRenderOption: input.dateTimeRenderOption
      });

      return response.data.values || [];
    } catch (error) {
      logger.error('Failed to get values', { error });
      throw error;
    }
  }

  async batchGetValues(input: BatchGetValuesInput): Promise<BatchGetValuesResponse> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.sheets.spreadsheets.values.batchGet({
        auth,
        spreadsheetId: input.spreadsheetId,
        ranges: input.ranges,
        valueRenderOption: input.valueRenderOption,
        dateTimeRenderOption: input.dateTimeRenderOption
      });

      return {
        spreadsheetId: input.spreadsheetId,
        valueRanges: response.data.valueRanges?.map(range => ({
          range: range.range || '',
          values: range.values || []
        })) || []
      };
    } catch (error) {
      logger.error('Failed to batch get values', { error });
      throw error;
    }
  }

  async batchUpdateValues(input: BatchUpdateValuesInput): Promise<BatchUpdateValuesResponse> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.sheets.spreadsheets.values.batchUpdate({
        auth,
        spreadsheetId: input.spreadsheetId,
        requestBody: {
          valueInputOption: input.valueInputOption || 'USER_ENTERED',
          data: input.data
        }
      });

      return {
        spreadsheetId: input.spreadsheetId,
        totalUpdatedRows: response.data.totalUpdatedRows || 0,
        totalUpdatedColumns: response.data.totalUpdatedColumns || 0,
        totalUpdatedCells: response.data.totalUpdatedCells || 0,
        responses: (response.data.responses || []).map(r => ({
          spreadsheetId: r.spreadsheetId || input.spreadsheetId,
          updatedRange: r.updatedRange || '',
          updatedRows: r.updatedRows || 0,
          updatedColumns: r.updatedColumns || 0,
          updatedCells: r.updatedCells || 0
        }))
      };
    } catch (error) {
      logger.error('Failed to batch update values', { error });
      throw error;
    }
  }

  async clearValues(input: ClearValuesInput): Promise<void> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      await this.sheets.spreadsheets.values.clear({
        auth,
        spreadsheetId: input.spreadsheetId,
        range: input.range
      });
    } catch (error) {
      logger.error('Failed to clear values', { error });
      throw error;
    }
  }

  async batchClearValues(input: BatchClearValuesInput): Promise<void> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      await this.sheets.spreadsheets.values.batchClear({
        auth,
        spreadsheetId: input.spreadsheetId,
        requestBody: {
          ranges: input.ranges
        }
      });
    } catch (error) {
      logger.error('Failed to batch clear values', { error });
      throw error;
    }
  }

  async getHealthStatus() {
    return this.tokenManager.getHealthStatus();
  }
}