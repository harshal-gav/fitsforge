import fs from 'node:fs';
import path from 'node:path';

/**
 * Loads `.env.local` and `.env` if present without overriding existing process.env variables
 * (so GitHub Actions secrets and explicit CLI env vars always take precedence).
 */
export function loadSocialEnv(cwd: string = process.cwd()): void {
  const candidates = ['.env.local', '.env'];
  for (const filename of candidates) {
    const filePath = path.join(cwd, filename);
    if (!fs.existsSync(filePath)) {
      continue;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) {
        continue;
      }
      const eqIdx = line.indexOf('=');
      if (eqIdx <= 0) {
        continue;
      }
      const key = line.slice(0, eqIdx).trim();
      if (!key || process.env[key] !== undefined) {
        continue;
      }
      let value = line.slice(eqIdx + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  }
}
