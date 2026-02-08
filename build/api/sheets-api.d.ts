import { sheets_v4 } from 'googleapis';
import type { SheetsApiConfig, CreateSpreadsheetInput, UpdateSheetDataInput, BatchUpdateInput, GetSheetDataInput, GetValuesInput, BatchGetValuesInput, BatchGetValuesResponse, BatchUpdateValuesInput, BatchUpdateValuesResponse, ClearValuesInput, BatchClearValuesInput } from '../types/sheets-api';
export declare class SheetsApi {
    private sheets;
    private tokenManager;
    constructor(config: SheetsApiConfig);
    createSpreadsheet(input: CreateSpreadsheetInput): Promise<sheets_v4.Schema$Spreadsheet>;
    updateSheetData(input: UpdateSheetDataInput): Promise<void>;
    batchUpdate(input: BatchUpdateInput): Promise<sheets_v4.Schema$BatchUpdateSpreadsheetResponse>;
    getSheetData(input: GetSheetDataInput): Promise<sheets_v4.Schema$Spreadsheet>;
    getValues(input: GetValuesInput): Promise<any[][]>;
    batchGetValues(input: BatchGetValuesInput): Promise<BatchGetValuesResponse>;
    batchUpdateValues(input: BatchUpdateValuesInput): Promise<BatchUpdateValuesResponse>;
    clearValues(input: ClearValuesInput): Promise<void>;
    batchClearValues(input: BatchClearValuesInput): Promise<void>;
    getHealthStatus(): Promise<import("../types/token-manager").TokenHealthStatus>;
}
