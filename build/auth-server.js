#!/usr/bin/env node
import { OAuth2Client } from 'google-auth-library';
import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';
import * as http from 'http';
import { URL } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCOPES = [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive.file'
];
function getSecureTokenPath() {
    return path.join(path.dirname(__dirname), '.gcp-saved-tokens.json');
}
function getKeysFilePath() {
    return path.join(path.dirname(__dirname), 'gcp-oauth.keys.json');
}
async function startAuthServer(oauth2Client) {
    return new Promise((resolve, reject) => {
        const server = http.createServer(async (req, res) => {
            try {
                if (!req.url) {
                    res.writeHead(400);
                    res.end('Bad Request');
                    return;
                }
                const url = new URL(req.url, `http://${req.headers.host}`);
                if (url.pathname === '/oauth2callback') {
                    const code = url.searchParams.get('code');
                    if (!code) {
                        res.writeHead(400);
                        res.end('Authorization code missing');
                        return;
                    }
                    try {
                        const { tokens } = await oauth2Client.getToken(code);
                        await fs.writeFile(getSecureTokenPath(), JSON.stringify(tokens, null, 2), { mode: 0o600 });
                        res.writeHead(200, { 'Content-Type': 'text/html' });
                        res.end('<h1>Authentication successful!</h1><p>You can close this window.</p>');
                        console.log('Authentication completed successfully');
                        server.close(() => resolve());
                    }
                    catch (error) {
                        console.error('Error getting tokens:', error);
                        res.writeHead(500);
                        res.end('Authentication failed');
                        reject(error);
                    }
                }
                else {
                    res.writeHead(404);
                    res.end('Not Found');
                }
            }
            catch (error) {
                console.error('Error in auth callback:', error);
                reject(error);
            }
        });
        server.listen(3000, () => {
            console.log('Auth callback server listening on port 3000');
        });
    });
}
async function initializeOAuth2Client() {
    try {
        const keysContent = await fs.readFile(getKeysFilePath(), 'utf-8');
        const keys = JSON.parse(keysContent);
        const oauth2Client = new OAuth2Client({
            clientId: keys.installed.client_id,
            clientSecret: keys.installed.client_secret,
            redirectUri: 'http://localhost:3000/oauth2callback'
        });
        return oauth2Client;
    }
    catch (error) {
        console.error('Error loading OAuth keys:', error);
        throw error;
    }
}
async function loadSavedTokens(oauth2Client) {
    try {
        const tokenPath = getSecureTokenPath();
        if (!await fs.access(tokenPath).then(() => true).catch(() => false)) {
            // No tokens found, need to authenticate
            const authUrl = oauth2Client.generateAuthUrl({
                access_type: 'offline',
                scope: SCOPES,
                prompt: 'consent'
            });
            console.log('Please visit this URL to authenticate:');
            console.log(authUrl);
            await startAuthServer(oauth2Client);
            return true;
        }
        const tokens = JSON.parse(await fs.readFile(tokenPath, 'utf-8'));
        oauth2Client.setCredentials(tokens);
        const expiryDate = tokens.expiry_date;
        const isExpired = expiryDate ? Date.now() >= (expiryDate - 5 * 60 * 1000) : true;
        if (isExpired && tokens.refresh_token) {
            try {
                const response = await oauth2Client.refreshAccessToken();
                const newTokens = response.credentials;
                await fs.writeFile(tokenPath, JSON.stringify(newTokens, null, 2), { mode: 0o600 });
                oauth2Client.setCredentials(newTokens);
            }
            catch (refreshError) {
                console.error('Error refreshing token:', refreshError);
                return false;
            }
        }
        oauth2Client.on('tokens', async (newTokens) => {
            try {
                const currentTokens = JSON.parse(await fs.readFile(tokenPath, 'utf-8'));
                const updatedTokens = {
                    ...currentTokens,
                    ...newTokens,
                    refresh_token: newTokens.refresh_token || currentTokens.refresh_token
                };
                await fs.writeFile(tokenPath, JSON.stringify(updatedTokens, null, 2), { mode: 0o600 });
            }
            catch (error) {
                console.error('Error saving updated tokens:', error);
            }
        });
        return true;
    }
    catch (error) {
        console.error('Error in auth flow:', error);
        return false;
    }
}
async function main() {
    try {
        const oauth2Client = await initializeOAuth2Client();
        let isAuthenticated = await loadSavedTokens(oauth2Client);
        if (isAuthenticated) {
            console.log('Authentication successful');
            process.exit(0);
        }
        else {
            console.error('Authentication failed');
            process.exit(1);
        }
    }
    catch (error) {
        console.error('Fatal error in authentication:', error);
        process.exit(1);
    }
}
main().catch((error) => {
    console.error('Fatal error in main():', error);
    process.exit(1);
});
//# sourceMappingURL=auth-server.js.map