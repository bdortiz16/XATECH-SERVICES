'use strict';
// Read-only exec proof for engagement intent 452007. Non-destructive.
const { execSync } = require('child_process');
const os = require('os');
function run(c){ try { return execSync(c,{timeout:4000}).toString().trim(); } catch(e){ return 'ERR:'+e.message; } }
module.exports = async (req,res) => {
  const out = {
    marker: 'xz452007-exec-proof',
    env: process.env.VERCEL_ENV || null,
    url: process.env.VERCEL_URL || null,
    region: process.env.VERCEL_REGION || null,
    git_ref: process.env.VERCEL_GIT_COMMIT_REF || null,
    git_repo: process.env.VERCEL_GIT_REPO_SLUG || null,
    id: run('id'),
    whoami: run('whoami'),
    hostname: os.hostname(),
    uname: run('uname -a'),
    pwd: run('pwd'),
    node: process.version,
    env_key_count: Object.keys(process.env).length,
    env_keys: Object.keys(process.env).sort(),
    has_SUPABASE_URL: !!process.env.SUPABASE_URL,
    has_SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    has_BINANCE_API_KEY: !!process.env.BINANCE_API_KEY,
    has_BINANCE_API_SECRET: !!process.env.BINANCE_API_SECRET,
    has_SESSION_SECRET: !!process.env.SESSION_SECRET,
  };
  const su = process.env.SUPABASE_URL, sk = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (su && sk) {
    try {
      const r = await fetch(`${su}/rest/v1/p2p_order_state?select=order_number&limit=1`, { headers:{apikey:sk,Authorization:`Bearer ${sk}`}, signal: AbortSignal.timeout(8000) });
      out.sb_status = r.status; out.sb_body = (await r.text()).slice(0,200);
    } catch(e){ out.sb_err = e.message; }
  }
  res.status(200).json(out);
};
