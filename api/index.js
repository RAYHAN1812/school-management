// Vercel Serverless Function: serves the whole Express API under /api/*.
// vercel.json rewrites every /api/... request here; Express sees the original URL.
import { createApp } from '../server/src/app.js';

export default createApp();
