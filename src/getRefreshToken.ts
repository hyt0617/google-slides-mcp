#!/usr/bin/env node
import { google } from 'googleapis';
import * as http from 'http';
import * as url from 'url';
import destroyer from 'server-destroy';
import { saveRefreshToken, getTokenFilePath } from './utils/tokenStore.js';
import { redact } from './utils/redact.js';

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = 'http://localhost:3000/oauth2callback';

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Please set the GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables');
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

const scopes = ['https://www.googleapis.com/auth/drive.file'];

const main = async (): Promise<void> => {
  const authorizeUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent',
  });

  const server = http
    .createServer(async (req, res) => {
      try {
        if (!req.url) {
          throw new Error('No URL in request');
        }

        const queryParams = url.parse(req.url, true).query;
        const code = queryParams.code;

        if (code) {
          const { tokens } = await oauth2Client.getToken(code as string);

          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(`
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <title>Authentication Successful</title>
            </head>
            <body>
              <h1>Authentication Successful!</h1>
              <p>Please close this window and return to the terminal.</p>
            </body>
            </html>
          `);

          if (!tokens.refresh_token) {
            console.error('No refresh token returned. Revoke the app in your Google account and retry.');
            server.destroy();
            return;
          }

          saveRefreshToken(tokens.refresh_token);
          console.log(`\nRefresh token saved to: ${getTokenFilePath()} (mode 0600)`);
          console.log('The MCP server will read it from this file automatically.');

          server.destroy();
        } else {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(`
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <title>Error</title>
            </head>
            <body>
              <h1>Authentication code not found</h1>
            </body>
            </html>
          `);
        }
      } catch (e) {
        const safe = redact(e);
        res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <title>Error</title>
          </head>
          <body>
            <h1>An error occurred</h1>
            <p>${safe}</p>
          </body>
          </html>
        `);
        console.error('Error:', safe);
      }
    })
    .listen(3000, () => {
      console.log('Open this URL in your browser to authorize:\n');
      console.log(`  ${authorizeUrl}\n`);
      console.log('Listening on http://localhost:3000/oauth2callback ...');
    });

  destroyer(server);
};

main().catch((e) => console.error(redact(e)));
