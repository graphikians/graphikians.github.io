/* SANX Connectors — Network Score (Cloudflare Worker + KV, free plan)
   POST /r      from client apps: {c:"mann-sports", s:[maanga,mila,meeting,kaam], g:give, t:teams}
                only COUNTS are stored — no names, no companies, no ₹
   GET  /score  totals for the SANX Impact Studio
   Bind a KV namespace as SCORE.  Allowed client ids below (anything else is ignored). */
const OK = ['mann-sports', 'ace-telecom', 'classic-curves'];
const H = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'content-type': 'application/json' };
const num = v => Math.max(0, Math.min(100000, parseInt(v) || 0));
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    if (req.method === 'POST' && u.pathname === '/r') {
      let b; try { b = JSON.parse(await req.text()); } catch (e) { return new Response('{}', { status: 400, headers: H }); }
      const c = String(b.c || ''); if (!OK.includes(c)) return new Response('{}', { status: 403, headers: H });
      const s = (Array.isArray(b.s) ? b.s : []).slice(0, 4).map(num);
      await env.SCORE.put('c:' + c, JSON.stringify({ s, g: num(b.g), t: num(b.t), at: Date.now() }));
      return new Response('{"ok":1}', { headers: H });
    }
    if (u.pathname === '/score') {
      const tot = { maanga: 0, mila: 0, meeting: 0, kaam: 0, give: 0, teams: 0, activeApps: 0, updated: 0 };
      for (const c of OK) {
        const v = await env.SCORE.get('c:' + c, 'json'); if (!v) continue;
        tot.activeApps++; [tot.maanga, tot.mila, tot.meeting, tot.kaam] = [0, 1, 2, 3].map((i, k) => [tot.maanga, tot.mila, tot.meeting, tot.kaam][k] + (v.s[i] || 0));
        tot.give += v.g; tot.teams += v.t; tot.updated = Math.max(tot.updated, v.at);
      }
      return new Response(JSON.stringify(tot), { headers: Object.assign({ 'cache-control': 'max-age=60' }, H) });
    }
    return new Response('{"app":"SANX Connectors score"}', { headers: H });
  }
};
