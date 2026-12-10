// Netlify Function: serves the whole Express API. netlify.toml redirects /api/* here.
import serverless from 'serverless-http';
import { createApp } from '../../server/src/app.js';

const app = createApp();

// Depending on how the request arrived, the path may be the function path
// (/.netlify/functions/api/...) rather than the public one (/api/...).
const PREFIX = '/.netlify/functions/api';
const handler = serverless((req, res) => {
  if (req.url.startsWith(PREFIX)) req.url = `/api${req.url.slice(PREFIX.length)}`;
  return app(req, res);
}, { binary: ['application/pdf', 'application/octet-stream', 'image/*', 'application/vnd.*', 'text/csv'] });

export { handler };
