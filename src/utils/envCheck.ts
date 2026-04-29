import { loadRefreshToken } from './tokenStore.js';

export const checkEnvironmentVariables = (): void => {
  const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
  const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

  if (!CLIENT_ID || !CLIENT_SECRET) {
    console.error('Error: GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables are required.');
    console.error('Please refer to the README.md for instructions on obtaining these credentials.');
    process.exit(1);
  }

  if (!loadRefreshToken()) {
    console.error(
      'Error: refresh token not found. Set GOOGLE_REFRESH_TOKEN env var or run `npm run get-token` to create ~/.config/google-slides-mcp/token.json.'
    );
    process.exit(1);
  }
};
