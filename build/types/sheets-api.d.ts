import { sheets_v4 } from 'googleapis';
export interface SheetsApiConfig {
    tokenPath: string;
    oauthKeysPath: string;
    warningThreshold?: number;
    criticalThreshold?: number;
}
export interface CreateSpreadsheetInput {
    title: string;
    sheets?: {
        title: string;
        gridProperties?: {
            rowCount?: number;
            columnCount?: number;
        };
    }[];
}
export interface UpdateSheetDataInput {
    spreadsheetId: string;
    range: string;
    values: any[][];
    valueInputOption?: 'RAW' | 'USER_ENTERED';
}
export interface BatchUpdateInput {
    spreadsheetId: string;
    requests: sheets_v4.Schema$Request[];
}
export interface GetSheetDataInput {
    spreadsheetId: string;
    ranges?: string[];
    includeGridData?: boolean;
}
export interface GetValuesInput {
    spreadsheetId: string;
    range: string;
    valueRenderOption?: 'FORMATTED_VALUE' | 'UNFORMATTED_VALUE' | 'FORMULA';
    dateTimeRenderOption?: 'SERIAL_NUMBER' | 'FORMATTED_STRING';
}
export interface BatchGetValuesInput {
    spreadsheetId: string;
    ranges: string[];
    valueRenderOption?: 'FORMATTED_VALUE' | 'UNFORMATTED_VALUE' | 'FORMULA';
    dateTimeRenderOption?: 'SERIAL_NUMBER' | 'FORMATTED_STRING';
}
export interface BatchGetValuesResponse {
    spreadsheetId: string;
    valueRanges: {
        range: string;
        values?: any[][];
    }[];
}
export interface BatchUpdateValuesInput {
    spreadsheetId: string;
    data: {
        range: string;
        values: any[][];
    }[];
    valueInputOption?: 'RAW' | 'USER_ENTERED';
}
export interface BatchUpdateValuesResponse {
    spreadsheetId: string;
    totalUpdatedRows: number;
    totalUpdatedColumns: number;
    totalUpdatedCells: number;
    responses: {
        spreadsheetId: string;
        updatedRange: string;
        updatedRows: number;
        updatedColumns: number;
        updatedCells: number;
    }[];
}
export interface ClearValuesInput {
    spreadsheetId: string;
    range: string;
}
export interface BatchClearValuesInput {
    spreadsheetId: string;
    ranges: string[];
}
export interface SheetPermission {
    role: 'owner' | 'organizer' | 'fileOrganizer' | 'writer' | 'commenter' | 'reader';
    type: 'user' | 'group' | 'domain' | 'anyone';
    emailAddress?: string;
    domain?: string;
}
