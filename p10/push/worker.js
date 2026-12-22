/* SANX Push — Cloudflare Worker (free plan). Sends real phone notifications to SANX client apps.
   Bindings: KV namespace "KV". Cron trigger: every 5 minutes.
   - GET  /vapid              -> {key} public VAPID key (generated once, stored in KV; no secret is ever typed anywhere)
   - POST /sub  {app,sub}     -> save a phone's push subscription, returns {id}
   - POST /rem  {id,app,rem:[{id,t,ts}]} -> save that phone's upcoming SANX Yaad reminders
   - POST /unsub {id}
   - cron: sends due reminders + new SANX Messages / new tool launches from p10/popup/popup.json */
const SITE = 'https://graphikians.github.io';
const ORIGINS = [SITE, 'https://app.sanx.club', 'http://localhost:8765'];
const enc = new TextEncoder();
const b64u = b => { let s = ''; const a = new Uint8Array(b); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
const ub64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a };
const cat = (...xs) => { const n = xs.reduce((a, x) => a + x.length, 0), o = new Uint8Array(n); let p = 0; for (const x of xs) { o.set(x, p); p += x.length } return o };
const hkdf = async (salt, ikm, info, len) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), len * 8));

async function vapid(env) {
  let v = await env.KV.get('vapid', 'json');
  if (v) return v;
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  v = { pub: b64u(await crypto.subtle.exportKey('raw', kp.publicKey)), jwk: await crypto.subtle.exportKey('jwk', kp.privateKey) };
  await env.KV.put('vapid', JSON.stringify(v));
  if (!(await env.KV.get('since'))) await env.KV.put('since', today());
  return v;
}
async function jwt(v, aud) {
  const h = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const p = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://sanxgraphikians.com' })));
  const key = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(h + '.' + p));
  return h + '.' + p + '.' + b64u(sig);
}
/* RFC 8291 (aes128gcm) payload encryption */
async function encrypt(sub, payload) {
  const ua = ub64(sub.keys.p256dh), auth = ub64(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, secret, cat(enc.encode('WebPush: info\0'), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(enc.encode(JSON.stringify(payload)), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}
async function send(env, sub, payload) {
  const v = await vapid(env);
  const aud = new URL(sub.endpoint).origin;
  const r = await fetch(sub.endpoint, { method: 'POST', headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high', Authorization: 'vapid t=' + (await jwt(v, aud)) + ', k=' + v.pub }, body: await encrypt(sub, payload) });
  return r.status;
}
function today() { const d = new Date(Date.now() + 5.5 * 3600e3); return d.toISOString().slice(0, 10) }
const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
const fill = (t, p) => String(t || '').replace(/\{name\}/g, p.name || '').replace(/\{biz\}/g, p.biz || '').replace(/\*/g, '');
const appUrl = (app, k, site) => (site || SITE) + '/' + app + '/' + (k ? (app === 'classic-curves' ? k + '/' : 'tools/' + k + '.html') : '');

async function allSubs(env) {
  const out = []; let cur;
  do { const l = await env.KV.list({ prefix: 's:', cursor: cur }); for (const k of l.keys) out.push(k.name); cur = l.list_complete ? null : l.cursor } while (cur);
  return out;
}
async function run(env) {
  const now = Date.now(), keys = await allSubs(env);
  if (!keys.length) return;
  let C = null; try { const r = await fetch(SITE + '/p10/popup/popup.json?t=' + now, { cf: { cacheTtl: 0 } }); if (r.ok) C = await r.json() } catch (e) {}
  const since = (await env.KV.get('since')) || today(), t = today();
  const sent = (await env.KV.get('b:sent', 'json')) || [];
  const bcast = [];
  if (C) {
    for (const m of C.msgs || []) if ((!m.from || m.from <= t) && (!m.until || t <= m.until) && !sent.includes(m.id)) bcast.push({ id: m.id, to: m.to || 'all', title: m.title, body: m.text, url: m.url || '', tool: m.tool || '' });
    for (const l of C.launches || []) if (l.from >= since && l.from <= t && t <= l.to && !sent.includes(l.id)) bcast.push({ id: l.id, to: l.apps || 'all', title: '🆕 ' + l.title + ' · ab live', body: l.text, tool: l.key });
  }
  for (const k of keys) {
    const S = await env.KV.get(k, 'json'); if (!S) continue;
    let dirty = false, gone = false; S.sent = S.sent || {};
    const P = (C && C.people && C.people[S.app]) || {};
    const jobs = [];
    for (const r of S.rem || []) { const key = r.id + '@' + r.ts; if (r.ts <= now + 60e3 && r.ts > now - 20 * 60e3 && !S.sent[key]) { S.sent[key] = now; dirty = true; jobs.push({ title: '⏰ ' + r.t, body: 'SANX Yaad · abhi ka kaam', url: appUrl(S.app, 'yaad', S.site), tag: 'yaad-' + r.id }) } }
    for (const b of bcast) if (b.to === 'all' || (Array.isArray(b.to) && b.to.includes(S.app))) jobs.push({ title: fill(b.title, P), body: fill(b.body, P), url: b.url ? fill(b.url, P) : appUrl(S.app, b.tool, S.site), tag: 'sanx-' + b.id });
    for (const j of jobs) { try { const st = await send(env, S.sub, j); if (st === 404 || st === 410) { gone = true; break } } catch (e) {} }
    if (gone) await env.KV.delete(k);
    else if (dirty) { for (const x in S.sent) if (now - S.sent[x] > 3 * 864e5) delete S.sent[x]; await env.KV.put(k, JSON.stringify(S)) }
  }
  if (bcast.length) await env.KV.put('b:sent', JSON.stringify(sent.concat(bcast.map(b => b.id)).slice(-300)));
}
const J = (o, req, st = 200) => { const og = req.headers.get('Origin'); return new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ORIGINS.includes(og) ? og : SITE, 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' } }) };
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return J({}, req);
    const u = new URL(req.url);
    try {
      if (u.pathname === '/vapid') return J({ key: (await vapid(env)).pub }, req);
      if (u.pathname === '/' ) return J({ ok: true, name: 'SANX Push' }, req);
      if (req.method !== 'POST') return J({ error: 'not found' }, req, 404);
      const b = await req.json();
      const app = String(b.app || '').replace(/[^a-z0-9-]/g, '').slice(0, 40);
      if (u.pathname === '/sub') {
        const s = b.sub; if (!s || !/^https:\/\//.test(s.endpoint || '') || !s.keys || !s.keys.p256dh || !s.keys.auth || !app) return J({ error: 'bad' }, req, 400);
        const id = await hex(s.endpoint), k = 's:' + id, old = (await env.KV.get(k, 'json')) || {};
        const og = req.headers.get('Origin'); const site = ORIGINS.includes(og) && !og.includes('localhost') ? og : SITE;
        await env.KV.put(k, JSON.stringify({ ...old, app, site, sub: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, at: Date.now(), rem: old.rem || [], sent: old.sent || {} }));
        if (b.hello) { try { await send(env, s, { title: '🔔 Notifications chalu!', body: 'Ab SANX aapko kaam aur naye updates time pe yaad dilayega.', url: appUrl(app, 'yaad', site), tag: 'hello' }) } catch (e) {} }
        return J({ id }, req);
      }
      if (u.pathname === '/rem') {
        const k = 's:' + String(b.id || '').replace(/[^a-f0-9]/g, ''); const S = await env.KV.get(k, 'json'); if (!S) return J({ error: 'gone' }, req, 410);
        const rem = (Array.isArray(b.rem) ? b.rem : []).slice(0, 200).map(r => ({ id: String(r.id).slice(0, 30), t: String(r.t).slice(0, 120), ts: +r.ts })).filter(r => r.ts > Date.now() - 60e3 && r.ts < Date.now() + 8 * 864e5);
        if (JSON.stringify(rem) !== JSON.stringify(S.rem || [])) { S.rem = rem; await env.KV.put(k, JSON.stringify(S)) }
        return J({ ok: true, n: rem.length }, req);
      }
      if (u.pathname === '/unsub') { await env.KV.delete('s:' + String(b.id || '').replace(/[^a-f0-9]/g, '')); return J({ ok: true }, req) }
      return J({ error: 'not found' }, req, 404);
    } catch (e) { return J({ error: 'server' }, req, 500) }
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(run(env)) }
};
