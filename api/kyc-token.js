/**
 * Vercel Serverless Function — POST /api/kyc-token
 *
 * Generates a Sumsub access token for the given wallet address.
 * The secret key never leaves the server.
 *
 * Deploy on Vercel: env vars SUMSUB_APP_TOKEN + SUMSUB_SECRET_KEY
 * are set in the Vercel project dashboard
 */
import crypto from 'crypto';
import https  from 'https';

function sumsubSign(secretKey, ts, path) {
  return crypto
    .createHmac('sha256', secretKey)
    .update(`${ts}POST${path}`)
    .digest('hex');
}

function fetchSumsub(path, appToken, sig, ts) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname : 'api.sumsub.com',
      path,
      method   : 'POST',
      headers  : {
        'X-App-Token'      : appToken,
        'X-App-Access-Sig' : sig,
        'X-App-Access-Ts'  : String(ts),
        'Content-Type'     : 'application/json',
        'Content-Length'   : 0,
      },
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });

    req.on('error', reject);
    req.end();
  });
}

export default async function handler(req, res) {
  // Allow CORS from your frontend origin
  res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') { res.status(200).end(); return; }
  if (req.method !== 'GET')     { res.status(405).json({ error: 'Method not allowed' }); return; }

  const { userId } = req.query;
  if (!userId) { res.status(400).json({ error: 'userId is required' }); return; }

  const appToken  = process.env.SUMSUB_APP_TOKEN;
  const secretKey = process.env.SUMSUB_SECRET_KEY;
  const levelName = process.env.SUMSUB_LEVEL_NAME || 'basic-kyc-level';

  if (!appToken || !secretKey) {
    res.status(500).json({
      error: 'SUMSUB_APP_TOKEN and SUMSUB_SECRET_KEY env vars are not configured.',
    });
    return;
  }

  const path = `/resources/accessTokens?userId=${encodeURIComponent(userId)}&levelName=${encodeURIComponent(levelName)}&ttlInSecs=600`;
  const ts   = Math.floor(Date.now() / 1000);
  const sig  = sumsubSign(secretKey, ts, path);

  try {
    const { status, body } = await fetchSumsub(path, appToken, sig, ts);
    res.status(status).setHeader('Content-Type', 'application/json').send(body);
  } catch (err) {
    res.status(502).json({ error: `Sumsub gateway error: ${err.message}` });
  }
}
