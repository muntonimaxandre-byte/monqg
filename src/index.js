// Mon QG : serveur Cloudflare Worker (authentification, sessions, API des données, en-têtes de sécurité)
const enc = new TextEncoder();
const COOKIE = '__Host-qg';
const IDLE = 7 * 86400;      // session expirée après 7 jours d'inactivité
const ABS = 30 * 86400;      // et au plus 30 jours au total
const MAX_STATE = 900000;    // taille maximale des données (octets)
const PUBLIC = new Set(['/login', '/login.html', '/login.js', '/login.css', '/manifest.webmanifest', '/sw.js', '/icons/icon-192.png', '/icons/icon-512.png']);
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'";

const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', ...h } });
const b64u = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const now = () => Math.floor(Date.now() / 1000);

async function sha(s) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s))); return [...d].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function ctEq(a, b) { const [x, y] = await Promise.all([sha(a), sha(b)]); let r = 0; for (let i = 0; i < x.length; i++) r |= x.charCodeAt(i) ^ y.charCodeAt(i); return r === 0; }

async function verifyPw(pw, stored) {
  const p = String(stored || '').split('$');
  if (p.length !== 5 || p[0] !== 'pbkdf2' || p[1] !== 'sha256') return false;
  const it = parseInt(p[2], 10);
  if (!(it >= 10000 && it <= 2000000)) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const got = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64d(p[3]), iterations: it }, key, 256));
  const want = b64d(p[4]);
  if (got.length !== want.length) return false;
  let r = 0; for (let i = 0; i < got.length; i++) r |= got[i] ^ want[i];
  return r === 0;
}

function secure(r, api) {
  const h = new Headers(r.headers);
  h.set('Content-Security-Policy', CSP);
  h.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('X-Frame-Options', 'DENY');
  h.set('Referrer-Policy', 'no-referrer');
  h.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=(), payment=(), usb=()');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  h.set('Cache-Control', api ? 'no-store' : 'private, no-cache');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

const sameOrigin = (req, url) => req.headers.get('Origin') === url.origin && req.headers.get('X-QG') === '1';
const audit = (env, event, ip) => env.DB.prepare('INSERT INTO audit (ts, event, ip) VALUES (?1, ?2, ?3)').bind(now(), event, ip).run();

async function session(req, env) {
  const c = (req.headers.get('Cookie') || '').split(';').map(x => x.trim()).find(x => x.startsWith(COOKIE + '='));
  if (!c) return null;
  const tok = c.slice(COOKIE.length + 1);
  if (!/^[A-Za-z0-9_-]{43}$/.test(tok)) return null;
  const h = await sha(tok), t = now();
  const r = await env.DB.prepare('SELECT created_at, expires_at, last_seen FROM sessions WHERE token_hash = ?1').bind(h).first();
  if (!r) return null;
  if (r.expires_at < t || r.created_at + ABS < t) { await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(h).run(); return null; }
  if (t - r.last_seen > 3600) await env.DB.prepare('UPDATE sessions SET last_seen = ?1, expires_at = ?2 WHERE token_hash = ?3').bind(t, Math.min(t + IDLE, r.created_at + ABS), h).run();
  return { h };
}

async function login(req, env, url) {
  if (!sameOrigin(req, url)) return json({ error: 'Origine refusée.' }, 403);
  const ip = req.headers.get('CF-Connecting-IP') || '0', t = now(), win = t - 900;
  const raw = await req.text();
  if (raw.length > 2000) return json({ error: 'Requête invalide.' }, 413);
  let b; try { b = JSON.parse(raw); } catch { return json({ error: 'Requête invalide.' }, 400); }
  await env.DB.prepare('DELETE FROM login_attempts WHERE ts < ?1').bind(t - 7 * 86400).run();
  const a = await env.DB.prepare('SELECT COUNT(*) n FROM login_attempts WHERE ip = ?1 AND ts > ?2 AND ok = 0').bind(ip, win).first();
  const g = await env.DB.prepare('SELECT COUNT(*) n FROM login_attempts WHERE ts > ?1 AND ok = 0').bind(win).first();
  if (a.n >= 5 || g.n >= 25) return json({ error: 'Trop de tentatives. Réessaie dans 15 minutes.' }, 429, { 'Retry-After': '900' });
  const okUser = await ctEq(String(b && b.u || '').slice(0, 128), env.APP_USER);
  const okPass = await verifyPw(String(b && b.p || '').slice(0, 256), env.PASSWORD_HASH);
  if (!(okUser && okPass)) {
    await env.DB.prepare('INSERT INTO login_attempts (ip, ts, ok) VALUES (?1, ?2, 0)').bind(ip, t).run();
    await audit(env, 'login_echec', ip);
    return json({ error: 'Identifiants incorrects.' }, 401);
  }
  await env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?1').bind(ip).run();
  const tok = b64u(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?1').bind(t).run();
  await env.DB.prepare('INSERT INTO sessions (token_hash, created_at, expires_at, last_seen) VALUES (?1, ?2, ?3, ?2)').bind(await sha(tok), t, t + IDLE).run();
  await audit(env, 'login_ok', ip);
  return json({ ok: 1 }, 200, { 'Set-Cookie': `${COOKIE}=${tok}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${ABS}` });
}

async function api(req, env, url, s) {
  const p = url.pathname, m = req.method, ip = req.headers.get('CF-Connecting-IP') || '0';
  const clear = `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`;
  if (m !== 'GET' && m !== 'HEAD' && !sameOrigin(req, url)) return json({ error: 'Origine refusée.' }, 403);
  if (p === '/api/state' && m === 'GET') {
    const r = await env.DB.prepare('SELECT version, data, updated_at FROM state WHERE id = 1').first();
    return json({ version: r.version, data: JSON.parse(r.data), updated_at: r.updated_at });
  }
  if (p === '/api/state' && m === 'PUT') {
    const raw = await req.text();
    if (raw.length > MAX_STATE) return json({ error: 'Données trop volumineuses.' }, 413);
    let b; try { b = JSON.parse(raw); } catch { return json({ error: 'JSON invalide.' }, 400); }
    if (!b || !Number.isInteger(b.version) || !b.data || typeof b.data !== 'object' || Array.isArray(b.data)) return json({ error: 'Format invalide.' }, 400);
    const r = await env.DB.prepare("UPDATE state SET data = ?1, version = version + 1, updated_at = datetime('now') WHERE id = 1 AND version = ?2").bind(JSON.stringify(b.data), b.version).run();
    if (!r.meta.changes) { const c = await env.DB.prepare('SELECT version FROM state WHERE id = 1').first(); return json({ error: 'conflit', version: c.version }, 409); }
    return json({ version: b.version + 1 });
  }
  if (p === '/api/export' && m === 'GET') {
    const r = await env.DB.prepare('SELECT data FROM state WHERE id = 1').first();
    return new Response(r.data, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="mon-qg-export.json"' } });
  }
  if (p === '/api/logout' && m === 'POST') {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(s.h).run();
    await audit(env, 'logout', ip);
    return json({ ok: 1 }, 200, { 'Set-Cookie': clear });
  }
  if (p === '/api/logout-all' && m === 'POST') {
    await env.DB.prepare('DELETE FROM sessions').run();
    await audit(env, 'logout_tout', ip);
    return json({ ok: 1 }, 200, { 'Set-Cookie': clear });
  }
  return json({ error: 'Introuvable.' }, 404);
}

async function route(req, env, url) {
  const p = url.pathname, m = req.method;
  if (!env.APP_USER || !env.PASSWORD_HASH) return json({ error: 'Configuration manquante : secrets APP_USER et PASSWORD_HASH.' }, 503);
  if (p === '/api/login' && m === 'POST') return login(req, env, url);
  if (PUBLIC.has(p) && (m === 'GET' || m === 'HEAD')) return env.ASSETS.fetch(req);
  const s = await session(req, env);
  if (!s) return p.startsWith('/api/') ? json({ error: 'Non connecté.' }, 401) : Response.redirect(url.origin + '/login', 302);
  if (p.startsWith('/api/')) return api(req, env, url, s);
  if (m !== 'GET' && m !== 'HEAD') return new Response('Méthode non autorisée', { status: 405 });
  return env.ASSETS.fetch(req);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    let res;
    try { res = await route(req, env, url); } catch (e) { console.error('erreur', e && e.message); res = json({ error: 'Erreur serveur.' }, 500); }
    return secure(res, url.pathname.startsWith('/api/'));
  }
};
