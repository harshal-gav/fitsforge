import http from 'node:http';
import { URL } from 'node:url';
import { loadSocialEnv } from './env';

const PORT = 8787;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/oauth2callback`;
const SCOPE = 'https://www.googleapis.com/auth/youtube.upload';

async function main(): Promise<void> {
  loadSocialEnv();
  const clientId = process.env.YOUTUBE_CLIENT_ID?.trim();
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    console.error(
      'Set YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET in your environment before running social:youtube-auth.',
    );
    process.exit(1);
  }

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', SCOPE);
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent');

  console.log('\n1. Open this URL in your browser and authorize your YouTube channel:\n');
  console.log(authUrl.toString());
  console.log(`\n2. Waiting for OAuth redirect on ${REDIRECT_URI} ...\n`);

  const code = await new Promise<string>((resolve, reject) => {
    const server = http.createServer((req, res) => {
      if (!req.url) {
        return;
      }
      const reqUrl = new URL(req.url, `http://127.0.0.1:${PORT}`);
      if (reqUrl.pathname !== '/oauth2callback') {
        res.writeHead(404);
        res.end('Not found');
        return;
      }

      const errParam = reqUrl.searchParams.get('error');
      const authCode = reqUrl.searchParams.get('code');
      if (errParam || !authCode) {
        res.writeHead(400, { 'Content-Type': 'text/html' });
        res.end(`<h1>Authorization failed</h1><p>${errParam ?? 'Missing code'}</p>`);
        server.close();
        reject(new Error(`OAuth callback error: ${errParam ?? 'missing code'}`));
        return;
      }

      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<h1>Success!</h1><p>You can close this tab and return to your terminal.</p>');
      server.close();
      resolve(authCode);
    });

    server.listen(PORT, '127.0.0.1');
  });

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: REDIRECT_URI,
      grant_type: 'authorization_code',
    }).toString(),
  });

  const tokenText = await tokenRes.text();
  if (!tokenRes.ok) {
    throw new Error(`Token exchange failed (${tokenRes.status}): ${tokenText}`);
  }

  const parsed = JSON.parse(tokenText) as { refresh_token?: string };
  if (!parsed.refresh_token) {
    throw new Error(
      `Google did not return a refresh_token. Revoke previous access in Google Account permissions and retry: ${tokenText}`,
    );
  }

  console.log('Add this value as your GitHub Secret YOUTUBE_REFRESH_TOKEN:\n');
  console.log(parsed.refresh_token);
  console.log('');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
