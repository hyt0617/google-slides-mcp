import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

const TOKEN_DIR = path.join(os.homedir(), '.config', 'google-slides-mcp');
const TOKEN_FILE = path.join(TOKEN_DIR, 'token.json');

export const getTokenFilePath = (): string => TOKEN_FILE;

export const saveRefreshToken = (refreshToken: string): void => {
  fs.mkdirSync(TOKEN_DIR, { recursive: true, mode: 0o700 });
  fs.writeFileSync(TOKEN_FILE, JSON.stringify({ refresh_token: refreshToken }), {
    mode: 0o600,
  });
};

export const loadRefreshToken = (): string | undefined => {
  const fromEnv = process.env.GOOGLE_REFRESH_TOKEN;
  if (fromEnv) return fromEnv;

  try {
    const raw = fs.readFileSync(TOKEN_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as { refresh_token?: unknown };
    return typeof parsed.refresh_token === 'string' ? parsed.refresh_token : undefined;
  } catch {
    return undefined;
  }
};
