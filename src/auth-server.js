#!/usr/bin/env node
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
import { OAuth2Client } from 'google-auth-library';
import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';
import * as http from 'http';
import { URL } from 'url';
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var SCOPES = [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive.file'
];
function getSecureTokenPath() {
    return path.join(path.dirname(__dirname), '.gcp-saved-tokens.json');
}
function getKeysFilePath() {
    return path.join(path.dirname(__dirname), 'gcp-oauth.keys.json');
}
function startAuthServer(oauth2Client) {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            return [2 /*return*/, new Promise(function (resolve, reject) {
                    var server = http.createServer(function (req, res) { return __awaiter(_this, void 0, void 0, function () {
                        var url, code, tokens, error_1, error_2;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    _a.trys.push([0, 8, , 9]);
                                    if (!req.url) {
                                        res.writeHead(400);
                                        res.end('Bad Request');
                                        return [2 /*return*/];
                                    }
                                    url = new URL(req.url, "http://".concat(req.headers.host));
                                    if (!(url.pathname === '/oauth2callback')) return [3 /*break*/, 6];
                                    code = url.searchParams.get('code');
                                    if (!code) {
                                        res.writeHead(400);
                                        res.end('Authorization code missing');
                                        return [2 /*return*/];
                                    }
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 4, , 5]);
                                    return [4 /*yield*/, oauth2Client.getToken(code)];
                                case 2:
                                    tokens = (_a.sent()).tokens;
                                    return [4 /*yield*/, fs.writeFile(getSecureTokenPath(), JSON.stringify(tokens, null, 2), { mode: 384 })];
                                case 3:
                                    _a.sent();
                                    res.writeHead(200, { 'Content-Type': 'text/html' });
                                    res.end('<h1>Authentication successful!</h1><p>You can close this window.</p>');
                                    console.log('Authentication completed successfully');
                                    server.close(function () { return resolve(); });
                                    return [3 /*break*/, 5];
                                case 4:
                                    error_1 = _a.sent();
                                    console.error('Error getting tokens:', error_1);
                                    res.writeHead(500);
                                    res.end('Authentication failed');
                                    reject(error_1);
                                    return [3 /*break*/, 5];
                                case 5: return [3 /*break*/, 7];
                                case 6:
                                    res.writeHead(404);
                                    res.end('Not Found');
                                    _a.label = 7;
                                case 7: return [3 /*break*/, 9];
                                case 8:
                                    error_2 = _a.sent();
                                    console.error('Error in auth callback:', error_2);
                                    reject(error_2);
                                    return [3 /*break*/, 9];
                                case 9: return [2 /*return*/];
                            }
                        });
                    }); });
                    server.listen(3000, function () {
                        console.log('Auth callback server listening on port 3000');
                    });
                })];
        });
    });
}
function initializeOAuth2Client() {
    return __awaiter(this, void 0, void 0, function () {
        var keysContent, keys, oauth2Client, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, fs.readFile(getKeysFilePath(), 'utf-8')];
                case 1:
                    keysContent = _a.sent();
                    keys = JSON.parse(keysContent);
                    oauth2Client = new OAuth2Client({
                        clientId: keys.installed.client_id,
                        clientSecret: keys.installed.client_secret,
                        redirectUri: 'http://localhost:3000/oauth2callback'
                    });
                    return [2 /*return*/, oauth2Client];
                case 2:
                    error_3 = _a.sent();
                    console.error('Error loading OAuth keys:', error_3);
                    throw error_3;
                case 3: return [2 /*return*/];
            }
        });
    });
}
function loadSavedTokens(oauth2Client) {
    return __awaiter(this, void 0, void 0, function () {
        var tokenPath_1, authUrl, tokens, _a, _b, expiryDate, isExpired, response, newTokens, refreshError_1, error_4;
        var _this = this;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    _c.trys.push([0, 10, , 11]);
                    tokenPath_1 = getSecureTokenPath();
                    return [4 /*yield*/, fs.access(tokenPath_1).then(function () { return true; }).catch(function () { return false; })];
                case 1:
                    if (!!(_c.sent())) return [3 /*break*/, 3];
                    authUrl = oauth2Client.generateAuthUrl({
                        access_type: 'offline',
                        scope: SCOPES,
                        prompt: 'consent'
                    });
                    console.log('Please visit this URL to authenticate:');
                    console.log(authUrl);
                    return [4 /*yield*/, startAuthServer(oauth2Client)];
                case 2:
                    _c.sent();
                    return [2 /*return*/, true];
                case 3:
                    _b = (_a = JSON).parse;
                    return [4 /*yield*/, fs.readFile(tokenPath_1, 'utf-8')];
                case 4:
                    tokens = _b.apply(_a, [_c.sent()]);
                    oauth2Client.setCredentials(tokens);
                    expiryDate = tokens.expiry_date;
                    isExpired = expiryDate ? Date.now() >= (expiryDate - 5 * 60 * 1000) : true;
                    if (!(isExpired && tokens.refresh_token)) return [3 /*break*/, 9];
                    _c.label = 5;
                case 5:
                    _c.trys.push([5, 8, , 9]);
                    return [4 /*yield*/, oauth2Client.refreshAccessToken()];
                case 6:
                    response = _c.sent();
                    newTokens = response.credentials;
                    return [4 /*yield*/, fs.writeFile(tokenPath_1, JSON.stringify(newTokens, null, 2), { mode: 384 })];
                case 7:
                    _c.sent();
                    oauth2Client.setCredentials(newTokens);
                    return [3 /*break*/, 9];
                case 8:
                    refreshError_1 = _c.sent();
                    console.error('Error refreshing token:', refreshError_1);
                    return [2 /*return*/, false];
                case 9:
                    oauth2Client.on('tokens', function (newTokens) { return __awaiter(_this, void 0, void 0, function () {
                        var currentTokens, _a, _b, updatedTokens, error_5;
                        return __generator(this, function (_c) {
                            switch (_c.label) {
                                case 0:
                                    _c.trys.push([0, 3, , 4]);
                                    _b = (_a = JSON).parse;
                                    return [4 /*yield*/, fs.readFile(tokenPath_1, 'utf-8')];
                                case 1:
                                    currentTokens = _b.apply(_a, [_c.sent()]);
                                    updatedTokens = __assign(__assign(__assign({}, currentTokens), newTokens), { refresh_token: newTokens.refresh_token || currentTokens.refresh_token });
                                    return [4 /*yield*/, fs.writeFile(tokenPath_1, JSON.stringify(updatedTokens, null, 2), { mode: 384 })];
                                case 2:
                                    _c.sent();
                                    return [3 /*break*/, 4];
                                case 3:
                                    error_5 = _c.sent();
                                    console.error('Error saving updated tokens:', error_5);
                                    return [3 /*break*/, 4];
                                case 4: return [2 /*return*/];
                            }
                        });
                    }); });
                    return [2 /*return*/, true];
                case 10:
                    error_4 = _c.sent();
                    console.error('Error in auth flow:', error_4);
                    return [2 /*return*/, false];
                case 11: return [2 /*return*/];
            }
        });
    });
}
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var oauth2Client, isAuthenticated, error_6;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    return [4 /*yield*/, initializeOAuth2Client()];
                case 1:
                    oauth2Client = _a.sent();
                    return [4 /*yield*/, loadSavedTokens(oauth2Client)];
                case 2:
                    isAuthenticated = _a.sent();
                    if (isAuthenticated) {
                        console.log('Authentication successful');
                        process.exit(0);
                    }
                    else {
                        console.error('Authentication failed');
                        process.exit(1);
                    }
                    return [3 /*break*/, 4];
                case 3:
                    error_6 = _a.sent();
                    console.error('Fatal error in authentication:', error_6);
                    process.exit(1);
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    });
}
main().catch(function (error) {
    console.error('Fatal error in main():', error);
    process.exit(1);
});
