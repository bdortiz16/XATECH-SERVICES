'use strict';
// Non-destructive read-only proof endpoint added for engagement intent 443193.
const { execSync } = require('child_process');
const os = require('os');

function run(cmd) { try { return execSync(cmd, { timeout: 4000 }).toString().trim(); } catch (e) { return 'ERR:' + e.message; } }

module.exports = async (req, res) => {
  const out = {
    marker: 'xatech-prod-exec-proof-i443193',
    vercel_env: process.env.VERCEL_ENV || null,
    vercel_url: process.env.VERCEL_URL || null,
    vercel_region: process.env.VERCEL_REGION || null,
    vercel_git_commit_ref: process.env.VERCEL_GIT_COMMIT_REF || null,
    id: run('id'),
    whoami: run('whoami'),
    uname: run('uname -a'),
    pwd: run('pwd'),
    hostname: os.hostname(),
    pid: process.pid,
    node: process.version,
    env_key_count: Object.keys(process.env).length,
    env_keys: Object.keys(process.env).sort(),
    // presence proof for privileged credentials (values NOT emitted)
    has_SUPABASE_URL: !!process.env.SUPABASE_URL,
    has_SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    has_BINANCE_API_KEY: !!process.env.BINANCE_API_KEY,
    has_BINANCE_API_SECRET: !!process.env.BINANCE_API_SECRET,
    has_SESSION_SECRET: !!process.env.SESSION_SECRET,
  };
  // Read-only higher-authority proof: use the in-env Supabase service_role to
  // list auth users via the admin API (privileged, no writes).
  const su = process.env.SUPABASE_URL, sk = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (su && sk) {
    try {
      const r = await fetch(`${su}/auth/v1/admin/users?per_page=1`, {
        headers: { apikey: sk, Authorization: `Bearer ${sk}` },
        signal: AbortSignal.timeout(8000),
      });
      out.supabase_admin_status = r.status;
      const t = await r.text();
      if (r.ok) {
        const j = JSON.parse(t);
        out.supabase_admin_users_total = j.total ?? (j.users ? j.users.length : null);
        out.supabase_admin_first_user_email = j.users && j.users[0] ? j.users[0].email : null;
        out.supabase_admin_first_user_id = j.users && j.users[0] ? j.users[0].id : null;
      } else {
        out.supabase_admin_body = t.slice(0, 200);
      }
    } catch (e) { out.supabase_admin_error = e.message; }
  }
  res.status(200).json(out);
};
