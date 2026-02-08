#!/usr/bin/env node
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import * as fs from 'fs/promises';
import * as path from 'path';
import { z } from 'zod';
// Define Zod schemas for validation
var CreateSpreadsheetSchema = z.object({
    title: z.string()
});
var WriteDataSchema = z.object({
    spreadsheetId: z.string(),
    range: z.string(),
    values: z.array(z.array(z.any()))
});
var ReadDataSchema = z.object({
    spreadsheetId: z.string(),
    range: z.string(),
    majorDimension: z.enum(['ROWS', 'COLUMNS']).optional()
});
// Create server instance
var server = new Server({
    name: 'google-sheets',
    version: '1.0.0',
}, {
    capabilities: {
        tools: {},
    },
});
// Initialize OAuth2 client
function initializeOAuth2Client() {
    return __awaiter(this, void 0, void 0, function () {
        var keysContent, keys, _a, client_id, client_secret, redirect_uris, error_1;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, fs.readFile(getKeysFilePath(), 'utf-8')];
                case 1:
                    keysContent = _b.sent();
                    keys = JSON.parse(keysContent);
                    _a = keys.installed, client_id = _a.client_id, client_secret = _a.client_secret, redirect_uris = _a.redirect_uris;
                    return [2 /*return*/, new OAuth2Client({
                            clientId: client_id,
                            clientSecret: client_secret,
                            redirectUri: 'http://localhost:3000/oauth2callback'
                        })];
                case 2:
                    error_1 = _b.sent();
                    console.error('Error loading OAuth keys:', error_1);
                    throw error_1;
                case 3: return [2 /*return*/];
            }
        });
    });
}
var oauth2Client;
function getKeysFilePath() {
    return path.join(path.dirname(new URL(import.meta.url).pathname), '../gcp-oauth.keys.json');
}
function getSecureTokenPath() {
    return path.join(path.dirname(new URL(import.meta.url).pathname), '../.gcp-saved-tokens.json');
}
function loadSavedTokens() {
    return __awaiter(this, void 0, void 0, function () {
        var tokenPath, tokens, _a, _b, expiryDate, isExpired, response, newTokens, refreshError_1, error_2;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    _c.trys.push([0, 8, , 9]);
                    tokenPath = getSecureTokenPath();
                    return [4 /*yield*/, fs.access(tokenPath).then(function () { return true; }).catch(function () { return false; })];
                case 1:
                    if (!(_c.sent())) {
                        console.error('No token file found');
                        return [2 /*return*/, false];
                    }
                    _b = (_a = JSON).parse;
                    return [4 /*yield*/, fs.readFile(tokenPath, 'utf-8')];
                case 2:
                    tokens = _b.apply(_a, [_c.sent()]);
                    oauth2Client.setCredentials(tokens);
                    expiryDate = tokens.expiry_date;
                    isExpired = expiryDate ? Date.now() >= (expiryDate - 5 * 60 * 1000) : true;
                    if (!(isExpired && tokens.refresh_token)) return [3 /*break*/, 7];
                    _c.label = 3;
                case 3:
                    _c.trys.push([3, 6, , 7]);
                    return [4 /*yield*/, oauth2Client.refreshAccessToken()];
                case 4:
                    response = _c.sent();
                    newTokens = response.credentials;
                    return [4 /*yield*/, fs.writeFile(tokenPath, JSON.stringify(newTokens, null, 2), { mode: 384 })];
                case 5:
                    _c.sent();
                    oauth2Client.setCredentials(newTokens);
                    return [3 /*break*/, 7];
                case 6:
                    refreshError_1 = _c.sent();
                    console.error('Error refreshing token:', refreshError_1);
                    return [2 /*return*/, false];
                case 7: return [2 /*return*/, true];
                case 8:
                    error_2 = _c.sent();
                    console.error('Error loading tokens:', error_2);
                    return [2 /*return*/, false];
                case 9: return [2 /*return*/];
            }
        });
    });
}
// List available tools
server.setRequestHandler(ListToolsRequestSchema, function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        return [2 /*return*/, {
                tools: [
                    {
                        name: 'create_spreadsheet',
                        description: 'Create a new Google Spreadsheet',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                title: {
                                    type: 'string',
                                    description: 'Title of the spreadsheet'
                                }
                            },
                            required: ['title']
                        }
                    },
                    {
                        name: 'read_data',
                        description: 'Read data from a spreadsheet',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                spreadsheetId: {
                                    type: 'string',
                                    description: 'ID of the spreadsheet'
                                },
                                range: {
                                    type: 'string',
                                    description: 'A1 notation range to read'
                                },
                                majorDimension: {
                                    type: 'string',
                                    enum: ['ROWS', 'COLUMNS'],
                                    description: 'Major dimension of the values'
                                }
                            },
                            required: ['spreadsheetId', 'range']
                        }
                    },
                    {
                        name: 'write_data',
                        description: 'Write data to a spreadsheet',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                spreadsheetId: {
                                    type: 'string',
                                    description: 'ID of the spreadsheet'
                                },
                                range: {
                                    type: 'string',
                                    description: 'A1 notation range to write'
                                },
                                values: {
                                    type: 'array',
                                    items: {
                                        type: 'array',
                                        items: {
                                            type: 'any'
                                        }
                                    },
                                    description: '2D array of values to write'
                                }
                            },
                            required: ['spreadsheetId', 'range', 'values']
                        }
                    }
                ]
            }];
    });
}); });
// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, function (request) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, name, args, sheets, _b, validArgs, response, validArgs, response, validArgs, response, error_3;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _a = request.params, name = _a.name, args = _a.arguments;
                sheets = google.sheets({ version: 'v4', auth: oauth2Client });
                _c.label = 1;
            case 1:
                _c.trys.push([1, 10, , 11]);
                _b = name;
                switch (_b) {
                    case 'create_spreadsheet': return [3 /*break*/, 2];
                    case 'read_data': return [3 /*break*/, 4];
                    case 'write_data': return [3 /*break*/, 6];
                }
                return [3 /*break*/, 8];
            case 2:
                validArgs = CreateSpreadsheetSchema.parse(args);
                return [4 /*yield*/, sheets.spreadsheets.create({
                        requestBody: {
                            properties: {
                                title: validArgs.title
                            }
                        }
                    })];
            case 3:
                response = _c.sent();
                return [2 /*return*/, {
                        content: [{
                                type: 'text',
                                text: "Spreadsheet created with ID: ".concat(response.data.spreadsheetId)
                            }]
                    }];
            case 4:
                validArgs = ReadDataSchema.parse(args);
                return [4 /*yield*/, sheets.spreadsheets.values.get({
                        spreadsheetId: validArgs.spreadsheetId,
                        range: validArgs.range,
                        majorDimension: validArgs.majorDimension
                    })];
            case 5:
                response = _c.sent();
                return [2 /*return*/, {
                        content: [{
                                type: 'text',
                                text: JSON.stringify(response.data.values || [], null, 2)
                            }]
                    }];
            case 6:
                validArgs = WriteDataSchema.parse(args);
                return [4 /*yield*/, sheets.spreadsheets.values.update({
                        spreadsheetId: validArgs.spreadsheetId,
                        range: validArgs.range,
                        valueInputOption: 'USER_ENTERED',
                        requestBody: {
                            values: validArgs.values
                        }
                    })];
            case 7:
                response = _c.sent();
                return [2 /*return*/, {
                        content: [{
                                type: 'text',
                                text: "Updated ".concat(response.data.updatedCells, " cells")
                            }]
                    }];
            case 8: throw new Error("Unknown tool: ".concat(name));
            case 9: return [3 /*break*/, 11];
            case 10:
                error_3 = _c.sent();
                if (error_3 instanceof z.ZodError) {
                    throw new Error("Invalid arguments: ".concat(error_3.errors.map(function (e) { return "".concat(e.path.join('.'), ": ").concat(e.message); }).join(', ')));
                }
                throw error_3;
            case 11: return [2 /*return*/];
        }
    });
}); });
// Start the server
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var maxRetries, retryCount, isAuthenticated, transport;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, initializeOAuth2Client()];
                case 1:
                    oauth2Client = _a.sent();
                    maxRetries = 3;
                    retryCount = 0;
                    _a.label = 2;
                case 2:
                    if (!(retryCount < maxRetries)) return [3 /*break*/, 5];
                    return [4 /*yield*/, loadSavedTokens()];
                case 3:
                    isAuthenticated = _a.sent();
                    if (isAuthenticated) {
                        return [3 /*break*/, 5];
                    }
                    console.error("Authentication attempt ".concat(retryCount + 1, " failed, ").concat(maxRetries - retryCount - 1, " retries remaining"));
                    console.error("Try running 'npm run auth' to generate new tokens");
                    retryCount++;
                    if (retryCount === maxRetries) {
                        console.error("All authentication attempts failed. Please run 'npm run auth' to refresh your tokens.");
                        process.exit(1);
                    }
                    return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, Math.pow(2, retryCount) * 1000); })];
                case 4:
                    _a.sent();
                    return [3 /*break*/, 2];
                case 5:
                    transport = new StdioServerTransport();
                    return [4 /*yield*/, server.connect(transport)];
                case 6:
                    _a.sent();
                    console.error('Google Sheets MCP Server running on stdio');
                    return [2 /*return*/];
            }
        });
    });
}
main().catch(function (error) {
    console.error('Fatal error in main():', error);
    process.exit(1);
});
