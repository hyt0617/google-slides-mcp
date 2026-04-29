const PATTERNS: RegExp[] = [
  /1\/\/[A-Za-z0-9_-]{20,}/g,
  /ya29\.[A-Za-z0-9_-]+/g,
  /"refresh_token"\s*:\s*"[^"]+"/g,
  /"access_token"\s*:\s*"[^"]+"/g,
  /"client_secret"\s*:\s*"[^"]+"/g,
  /Bearer\s+[A-Za-z0-9._-]+/g,
];

export const redact = (input: unknown): string => {
  let s: string;
  try {
    s = typeof input === 'string' ? input : JSON.stringify(input);
  } catch {
    s = String(input);
  }
  for (const re of PATTERNS) {
    s = s.replace(re, '[REDACTED]');
  }
  return s;
};
