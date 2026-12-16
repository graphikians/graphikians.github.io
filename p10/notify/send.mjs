// SANX Power 10 — daily notification sender (runs on GitHub Actions)
import fs from 'node:fs';
const KEY = process.env.ONESIGNAL_REST_KEY, APP = '68535f18-299e-4f15-8dc2-cfd8c5e388cd';
if (!KEY) { console.log('ONESIGNAL_REST_KEY secret missing — skipping'); process.exit(0); }
if (process.env.P10_TEST === 'true') { // key check: sends to a tag nobody has
  const r = await fetch('https://api.onesignal.com/notifications?c=push', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Key ' + KEY },
    body: JSON.stringify({ app_id: APP, target_channel: 'push', filters: [{ field: 'tag', key: 'client', relation: '=', value: '__key_test__' }], contents: { en: 'test' } }) });
  console.log('KEY TEST →', r.status, await r.text()); process.exit(r.status < 300 ? 0 : 1);
}
const clients = JSON.parse(fs.readFileSync('p10/clients.json', 'utf8'));
const ist = new Date(Date.now() + 5.5 * 3600e3); // today in India
const todayUTC = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
for (const c of clients) {
  let D; try { D = JSON.parse(fs.readFileSync(c.data, 'utf8')); } catch { console.log(c.id, ': no data'); continue; }
  if (!D.items?.length) { console.log(c.id, ': empty'); continue; }
  const per = D.per || 10, days = Math.ceil(D.items.length / per);
  const [y, m, d] = D.start.split('-').map(Number);
  const day = Math.round((todayUTC - Date.UTC(y, m - 1, d)) / 864e5);
  if (day < 0 || day >= days) { console.log(c.id, ': no new asks today (day', day + 1, 'of', days, ')'); continue; }
  const t = D.items.slice(day * per, day * per + per), cats = [...new Set(t.map(x => x.c))];
  const body = {
    app_id: APP, target_channel: 'push',
    filters: [{ field: 'tag', key: 'client', relation: '=', value: c.id }],
    headings: { en: `🔔 SANX Power 10 · Day ${day + 1}` },
    contents: { en: `Aaj ke ${t.length} naye Specific Asks ready — ${cats.slice(0, 2).join(', ')}${cats.length > 2 ? ' +' + (cats.length - 2) : ''}. Abhi kholo!` },
    url: c.url, chrome_web_icon: c.icon, web_push_topic: 'power10-' + c.id
  };
  const r = await fetch('https://api.onesignal.com/notifications?c=push', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Key ' + KEY }, body: JSON.stringify(body)
  });
  console.log(c.id, 'day', day + 1, '→', r.status, await r.text());
}
