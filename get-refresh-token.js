import { google } from 'googleapis';
import fs from 'fs';
import readline from 'readline';

const CREDENTIALS_PATH = '/Users/apple/Documents/Cline/MCP/google-sheets-mcp/gcp-oauth.keys.json';
const TOKEN_PATH = '/Users/apple/Documents/Cline/MCP/google-sheets-mcp/.gcp-refresh-token.json'; // Store just the refresh token

const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
];

const getCredentials = () => {
    try {
        const content = fs.readFileSync(CREDENTIALS_PATH);
        return JSON.parse(content.toString());
    } catch (err) {
        console.error('Error loading client secret file:', err);
        throw new Error('Could not load credentials file. Please follow the setup instructions.');
    }
};


const authorize = async (authCode) => {
  const credentials = getCredentials();
  const { client_secret, client_id, redirect_uris } = credentials.installed;
  const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

  if (authCode) {
    // Use provided authorization code
    try {
      const { tokens } = await oAuth2Client.getToken(authCode);
      if (!tokens.refresh_token) {
        throw new Error("Didn't get a refresh token. You may need to remove old tokens as described in the README.");
      }
      console.log('Refresh token:', tokens.refresh_token); // Log the refresh token

      fs.writeFileSync(TOKEN_PATH, JSON.stringify({ refresh_token: tokens.refresh_token })); // Store refresh token
      console.log('Refresh token saved to', TOKEN_PATH);
    } catch (err) {
      console.error('Error while trying to retrieve access token', err);
    }
  } else {
    // Interactive authorization flow
    const authUrl = oAuth2Client.generateAuthUrl({
      access_type: 'offline', // Important for getting a refresh token
      scope: SCOPES,
      prompt: 'consent', // Force consent screen for refresh token
    });

    console.log('Authorize this app by visiting this URL:', authUrl);

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const code = await new Promise((resolve) => {
      rl.question('Enter the code from that page here: ', (code) => {
        rl.close();
        resolve(code);
      });
    });
      try {
          const {tokens} = await oAuth2Client.getToken(code)
          if(!tokens.refresh_token){
            throw new Error("Didn't get a refresh token")
          }
          console.log("Refresh token", tokens.refresh_token)
          fs.writeFileSync(TOKEN_PATH, JSON.stringify({refresh_token: tokens.refresh_token}))
          console.log("Refresh token saved to", TOKEN_PATH)
      }
      catch(err){
        console.error("Error while trying to retrieve access token", err)
      }
  }
};

const code = process.argv[2]; // Get code from command line
authorize(code).catch(console.error);