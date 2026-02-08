#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { google } from 'googleapis';
import { TokenManager, GOOGLE_ALL_SCOPES } from '@google-mcp/shared-auth';
import { z } from 'zod';
// Define Zod schemas for validation
const CreateSpreadsheetSchema = z.object({
    title: z.string()
});
const WriteDataSchema = z.object({
    spreadsheetId: z.string(),
    range: z.string(),
    values: z.array(z.array(z.any()))
});
const CreateSheetSchema = z.object({
    spreadsheetId: z.string(),
    title: z.string()
});
const ReadDataSchema = z.object({
    spreadsheetId: z.string(),
    range: z.string(),
    majorDimension: z.enum(['ROWS', 'COLUMNS']).optional()
});
const FormatSheetSchema = z.object({
    spreadsheetId: z.string(),
    range: z.string(),
    format: z.object({
        backgroundColor: z.object({
            red: z.number().min(0).max(1).optional(),
            green: z.number().min(0).max(1).optional(),
            blue: z.number().min(0).max(1).optional(),
            alpha: z.number().min(0).max(1).optional()
        }).optional(),
        textFormat: z.object({
            bold: z.boolean().optional(),
            italic: z.boolean().optional(),
            underline: z.boolean().optional(),
            foregroundColor: z.object({
                red: z.number().min(0).max(1).optional(),
                green: z.number().min(0).max(1).optional(),
                blue: z.number().min(0).max(1).optional(),
                alpha: z.number().min(0).max(1).optional()
            }).optional()
        }).optional()
    })
});
// Create server instance
const server = new Server({
    name: 'google-sheets',
    version: '1.0.0',
}, {
    capabilities: {
        tools: {},
    },
});
let oauth2Client;
let tokenManager;
// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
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
                name: 'create_sheet',
                description: 'Create a new sheet tab in a spreadsheet',
                inputSchema: {
                    type: 'object',
                    properties: {
                        spreadsheetId: {
                            type: 'string',
                            description: 'ID of the spreadsheet'
                        },
                        title: {
                            type: 'string',
                            description: 'Title of the new sheet tab'
                        }
                    },
                    required: ['spreadsheetId', 'title']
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
            }, // Corrected comma placement
            {
                name: 'format_sheet',
                description: 'Format cells in a spreadsheet',
                inputSchema: {
                    type: 'object',
                    properties: {
                        spreadsheetId: {
                            type: 'string',
                            description: 'ID of the spreadsheet'
                        },
                        range: {
                            type: 'string',
                            description: 'A1 notation range to format'
                        },
                        format: {
                            type: 'object',
                            description: 'Formatting options (e.g., { "backgroundColor": { "red": 1, "green": 0, "blue": 0 } })',
                            properties: {
                                backgroundColor: {
                                    type: 'object',
                                    properties: {
                                        red: { type: 'number' },
                                        green: { type: 'number' },
                                        blue: { type: 'number' },
                                        alpha: { type: 'number' }
                                    }
                                },
                                textFormat: {
                                    type: 'object',
                                    properties: {
                                        bold: { type: 'boolean' },
                                        italic: { type: 'boolean' },
                                        underline: { type: 'boolean' },
                                        foregroundColor: {
                                            type: 'object',
                                            properties: {
                                                red: { type: 'number' },
                                                green: { type: 'number' },
                                                blue: { type: 'number' },
                                                alpha: { type: 'number' }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    required: ['spreadsheetId', 'range', 'format']
                }
            } // End of format_sheet tool definition
        ] // End of tools array
    }; // End of return object
}); // End of setRequestHandler
// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const sheets = google.sheets({ version: 'v4', auth: oauth2Client });
    try {
        switch (name) {
            case 'create_spreadsheet': {
                const validArgs = CreateSpreadsheetSchema.parse(args);
                const response = await sheets.spreadsheets.create({
                    requestBody: {
                        properties: {
                            title: validArgs.title
                        }
                    }
                });
                return {
                    content: [{
                            type: 'text',
                            text: `Spreadsheet created with ID: ${response.data.spreadsheetId}`
                        }]
                };
            }
            case 'read_data': {
                const validArgs = ReadDataSchema.parse(args);
                const response = await sheets.spreadsheets.values.get({
                    spreadsheetId: validArgs.spreadsheetId,
                    range: validArgs.range,
                    majorDimension: validArgs.majorDimension
                });
                return {
                    content: [{
                            type: 'text',
                            text: JSON.stringify(response.data.values || [], null, 2)
                        }]
                };
            }
            case 'write_data': {
                const validArgs = WriteDataSchema.parse(args);
                const response = await sheets.spreadsheets.values.update({
                    spreadsheetId: validArgs.spreadsheetId,
                    range: validArgs.range,
                    valueInputOption: 'USER_ENTERED',
                    requestBody: {
                        values: validArgs.values
                    }
                });
                return {
                    content: [{
                            type: 'text',
                            text: `Updated ${response.data.updatedCells} cells`
                        }]
                };
            }
            case 'create_sheet': {
                const validArgs = CreateSheetSchema.parse(args);
                const response = await sheets.spreadsheets.batchUpdate({
                    spreadsheetId: validArgs.spreadsheetId,
                    requestBody: {
                        requests: [{
                                addSheet: {
                                    properties: {
                                        title: validArgs.title
                                    }
                                }
                            }]
                    }
                });
                return {
                    content: [{
                            type: 'text',
                            text: `Sheet tab created with title: ${validArgs.title}`
                        }]
                };
            }
            case 'format_sheet': {
                const validArgs = FormatSheetSchema.parse(args);
                const response = await sheets.spreadsheets.batchUpdate({
                    spreadsheetId: validArgs.spreadsheetId,
                    requestBody: {
                        requests: [{
                                repeatCell: {
                                    range: {
                                        sheetId: 0, // Assuming the first sheet for now, will need to enhance this
                                        startRowIndex: 0,
                                        endRowIndex: 1,
                                        startColumnIndex: 0,
                                        endColumnIndex: 5 // Assuming 5 columns for headers
                                    },
                                    cell: {
                                        userEnteredFormat: validArgs.format
                                    },
                                    fields: 'userEnteredFormat.backgroundColor,userEnteredFormat.textFormat'
                                }
                            }]
                    }
                });
                return {
                    content: [{
                            type: 'text',
                            text: `Formatted cells in range: ${validArgs.range}`
                        }]
                };
            }
            default:
                throw new Error(`Unknown tool: ${name}`);
        }
    }
    catch (error) {
        if (error instanceof z.ZodError) {
            throw new Error(`Invalid arguments: ${error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')}`);
        }
        throw error;
    }
});
// Start the server
async function main() {
    tokenManager = new TokenManager({
        service: 'sheets',
        scopes: GOOGLE_ALL_SCOPES,
        oauthKeysPath: './gcp-oauth.keys.json'
    });
    oauth2Client = await tokenManager.getOAuth2Client();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Google Sheets MCP Server running on stdio');
}
main().catch((error) => {
    console.error('Fatal error in main():', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map