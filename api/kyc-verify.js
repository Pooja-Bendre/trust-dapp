/**
 * Vercel Serverless Function — POST /api/kyc-verify
 *
 * Proxies World ID proof verification to Worldcoin's cloud API.
 * The app_id is public (not a secret), so no sensitive env vars needed.
 *
 * Required env var on Vercel:
 *   VITE_WORLDCOIN_APP_ID — from developer.worldcoin.org (free
 */
import https from 'https';

function worldcoinVerify(appId, body) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const options = {
      hostname : 'developer.worldcoin.org',
      path     : `/api/v2/verify/${encodeURIComponent(appId)}`,
      method   : 'POST',
      headers  : {
        'Content-Type'   : 'application/json',
        'Content-Length' : Buffer.byteLength(payload),
      },
    };

    const req = https.request(options, (res) => {
      let out = '';
      res.on('data', (c) => { out += c; });
      res.on('end', () => resolve({ status: res.statusCode, body: out }));
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.status(200).end(); return; }
  if (req.method !== 'POST')    { res.status(405).json({ error: 'Method not allowed' }); return; }

  const appId = req.query.app_id || process.env.VITE_WORLDCOIN_APP_ID;
  if (!appId) {
    res.status(400).json({ error: 'app_id is required. Set VITE_WORLDCOIN_APP_ID env var on Vercel.' });
    return;
  }

  try {
    const { status, body } = await worldcoinVerify(appId, req.body);
    res.status(status).setHeader('Content-Type', 'application/json').send(body);
  } catch (err) {
    res.status(502).json({ error: `Worldcoin gateway error: ${err.message}` });
  }
}
