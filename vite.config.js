import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import https from 'https';

/**
 * Vite dev-server plugin: exposes POST /api/kyc/verify
 *
 * Proxies World ID proof verification to Worldcoin's cloud API.
 * The app_id is taken from the query string (it's public — not a secret).
 *
 * Required env var (add to .env):
 *   VITE_WORLDCOIN_APP_ID — from developer.worldcoin.org (free personal account
 */
function kycVerifyPlugin() {
  return {
    name: 'kyc-verify-api',
    configureServer(server) {
      server.middlewares.use('/api/kyc/verify', (req, res) => {
        if (req.method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        const urlObj = new URL(req.url, 'http://localhost');
        const appId  = urlObj.searchParams.get('app_id') ||
                       process.env.VITE_WORLDCOIN_APP_ID;

        if (!appId) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'app_id is required. Set VITE_WORLDCOIN_APP_ID in .env' }));
          return;
        }

        let body = '';
        req.on('data', (chunk) => { body += chunk; });
        req.on('end', () => {
          const options = {
            hostname : 'developer.worldcoin.org',
            path     : `/api/v2/verify/${encodeURIComponent(appId)}`,
            method   : 'POST',
            headers  : {
              'Content-Type'   : 'application/json',
              'Content-Length' : Buffer.byteLength(body),
            },
          };

          const proxy = https.request(options, (wldRes) => {
            let out = '';
            wldRes.on('data', (c) => { out += c; });
            wldRes.on('end', () => {
              res.writeHead(wldRes.statusCode, { 'Content-Type': 'application/json' });
              res.end(out);
            });
          });

          proxy.on('error', (err) => {
            res.writeHead(502, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: `Worldcoin gateway error: ${err.message}` }));
          });

          proxy.write(body);
          proxy.end();
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), kycVerifyPlugin()],
  server: {
    port: 3000,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
