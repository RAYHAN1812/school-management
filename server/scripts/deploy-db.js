/**
 * Build-time database step for Vercel (run by `npm run vercel-build`).
 *
 * 1. `prisma migrate deploy` against DIRECT_URL (Supabase session/direct
 *    connection: migrations cannot run through the transaction pooler).
 * 2. If DEMO_PASSWORD is set, run the idempotent demo seed.
 *
 * Without DIRECT_URL the step is skipped, so preview builds without database
 * credentials still succeed.
 */
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const directUrl = process.env.DIRECT_URL;

if (!directUrl) {
  console.log('[deploy-db] DIRECT_URL not set; skipping migrations and seed.');
  process.exit(0);
}

const env = { ...process.env, DATABASE_URL: directUrl };
const run = (cmd) => execSync(cmd, { cwd: serverDir, env, stdio: 'inherit' });

console.log('[deploy-db] Applying migrations...');
run('npx prisma migrate deploy');

if (process.env.DEMO_PASSWORD) {
  console.log('[deploy-db] Seeding demo data (idempotent)...');
  run('npx prisma generate');
  run('node prisma/seed.js');
} else {
  console.log('[deploy-db] DEMO_PASSWORD not set; skipping demo seed.');
}
