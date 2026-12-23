/* SANX Push — Cloudflare Worker (free plan). Sends real phone notifications to SANX client apps.
   Bindings: KV namespace "KV". Cron trigger: every 5 minutes.
   - GET  /vapid              -> {key} public VAPID key (generated once, stored in KV; no secret is ever typed anywhere)
   - POST /sub  {app,sub}     -> save a phone's push subscription, returns {id}
   - POST /rem  {id,app,rem:[{id,t,ts}]} -> save that phone's upcoming SANX Yaad reminders
   - POST /unsub {id}
   - Shubh Post (festival posts): GET /shubh/<app> (list), GET /shubh/i/<key> (image),
     POST /shubh/up|set|del|clients|logo|check, GET /shubh/logo/<app> with header X-Key (only its SHA-256 is in this file).
     Every image and list entry auto-deletes 7 days after its festival (KV expiration), so storage never grows.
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
const J = (o, req, st = 200) => { const og = req.headers.get('Origin'); return new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ORIGINS.includes(og) ? og : SITE, 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, X-Key', Vary: 'Origin' } }) };

/* ---------- SHUBH POST ---------- */
const KHASH = 'ac81d16f814a96de356707a9bd0ba8373cfd4c1e412aac8c76f561706f8251e4';
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const okKey = async req => (await sha(req.headers.get('X-Key') || '')) === KHASH;
const okApp = a => /^[a-z0-9-]{2,40}$/.test(String(a || ''));
const expOf = date => { const [y, m, d] = String(date).split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 1000) + 8 * 86400 }; /* festival day + 7 full days */
async function shList(env, app) { const now = Date.now() / 1000; return ((await env.KV.get('sh:m:' + app, 'json')) || []).filter(e => e.exp > now) }
async function shSave(env, app, L) { if (!L.length) return env.KV.delete('sh:m:' + app); await env.KV.put('sh:m:' + app, JSON.stringify(L), { expiration: Math.max(...L.map(e => e.exp)) }) }
const shOut = (u, e) => ({ id: e.id, fest: e.fest, date: e.date, on: !!e.on, at: e.at, exp: e.exp, opts: Array.from({ length: e.n }, (_, i) => u.origin + '/shubh/i/' + e.id + '-' + i) });
async function shubh(req, env, u) {
  const parts = u.pathname.split('/').filter(Boolean);
  if (req.method === 'GET' && parts[1] === 'i') {
    const k = String(parts[2] || '').replace(/[^a-z0-9-]/g, ''); const r = await env.KV.getWithMetadata('sh:i:' + k, 'arrayBuffer');
    if (!r.value) return new Response('gone', { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
    return new Response(r.value, { headers: { 'Content-Type': (r.metadata && r.metadata.t) || 'image/webp', 'Cache-Control': 'public, max-age=604800, immutable', 'Access-Control-Allow-Origin': '*' } });
  }
  if (req.method === 'GET' && parts[1] === 'logo') {
    const a = String(parts[2] || ''); const r = okApp(a) ? await env.KV.getWithMetadata('sh:logo:' + a, 'arrayBuffer') : {};
    if (!r.value) return new Response('none', { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
    return new Response(r.value, { headers: { 'Content-Type': (r.metadata && r.metadata.t) || 'image/png', 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*' } });
  }
  if (req.method === 'GET') { const app = String(parts[1] || ''); if (!okApp(app)) return J([], req); return J((await shList(env, app)).map(e => shOut(u, e)), req) }
  if (!(await okKey(req))) return J({ error: 'key' }, req, 403);
  const b = await req.json(), act = parts[1];
  if (act === 'check') return J({ ok: true }, req);
  if (act === 'clients') {
    let C = (await env.KV.get('sh:clients', 'json')) || {};
    if (b.set) C = b.set;
    if (b.merge && okApp(b.merge.app)) { const { app: a, ...v } = b.merge; C[a] = { ...(C[a] || {}), ...v } }
    if (b.set || b.merge) await env.KV.put('sh:clients', JSON.stringify(C));
    return J(C, req);
  }
  const app = String(b.app || ''); if (!okApp(app)) return J({ error: 'app' }, req, 400);
  if (act === 'logo') { const m = /^data:(image\/(?:webp|png|jpeg));base64,(.+)$/.exec(b.img || ''); if (!m) return J({ error: 'img' }, req, 400); const bin = ub64(m[2].replace(/\+/g, '-').replace(/\//g, '_')); if (bin.length > 1.5e6) return J({ error: 'big' }, req, 400); await env.KV.put('sh:logo:' + app, bin, { metadata: { t: m[1] } }); return J({ ok: true }, req) }
  let L = await shList(env, app);
  if (act === 'up') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || '')) return J({ error: 'date' }, req, 400);
    const exp = expOf(b.date); if (exp < Date.now() / 1000 + 3600) return J({ error: 'old' }, req, 400);
    const imgs = (b.imgs || []).slice(0, 3); if (!imgs.length) return J({ error: 'imgs' }, req, 400);
    const id = b.date.replace(/-/g, '') + Math.random().toString(36).slice(2, 7);
    for (let i = 0; i < imgs.length; i++) { const m = /^data:(image\/(?:webp|jpeg|png));base64,(.+)$/.exec(imgs[i]); if (!m) return J({ error: 'img' }, req, 400); const bin = ub64(m[2].replace(/\+/g, '-').replace(/\//g, '_')); if (bin.length > 3e6) return J({ error: 'big' }, req, 400); await env.KV.put('sh:i:' + id + '-' + i, bin, { expiration: exp, metadata: { t: m[1] } }) }
    L = L.filter(e => !(e.date === b.date && b.replace)); L.push({ id, fest: String(b.fest || 'Festival').slice(0, 60), date: b.date, on: b.on !== false, n: imgs.length, exp, at: Date.now() }); L.sort((x, y) => x.date < y.date ? -1 : 1);
  } else if (act === 'set') { L = L.map(e => e.id === b.id ? { ...e, on: !!b.on } : e) }
  else if (act === 'del') { const e = L.find(x => x.id === b.id); if (e) for (let i = 0; i < e.n; i++) await env.KV.delete('sh:i:' + e.id + '-' + i); L = L.filter(x => x.id !== b.id) }
  else return J({ error: 'not found' }, req, 404);
  await shSave(env, app, L); return J(L.map(e => shOut(u, e)), req);
}
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return J({}, req);
    const u = new URL(req.url);
    try {
      if (u.pathname.startsWith('/shubh/')) return await shubh(req, env, u);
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
