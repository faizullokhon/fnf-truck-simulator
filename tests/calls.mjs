/** Plays all 30 driver calls to the end. */
import { open, rest } from './open.mjs';
const { b, p, errs } = await open(1180, 760); p.setDefaultTimeout(60000); let pass = 0, fail = 0; const ck = (n, v, x = '') => { v ? pass++ : fail++; if (!v || process.env.V) console.log(v ? 'ok  ' : 'FAIL', n, x); };
const get = (k) => p.evaluate(`(() => { const s = window.__sim.app.getState(); return ${k}; })()`); const w = (ms = 350) => p.waitForTimeout(ms);
const nav = async (n) => { await p.locator('nav.left').getByRole('tab', { name: 'Training', exact: true }).click(); await p.locator('nav.left').getByRole('button', { name: n, exact: true }).click(); }; const panel = p.locator('aside').last();
await p.evaluate(() => { window.__sim.gl.render = () => {}; }); await nav('Driver is calling'); await w(); const n = await panel.locator('.row').count(); ck('30 calls', n === 30, n);
for (let c = 0; c < n; c++) {
  await panel.locator('.row').nth(c).click(); await w(); const title = await panel.locator('h2').first().innerText();
  { const NONE = ['AC blows warm air', 'Cranks but does not start', 'Batteries dead again', 'Truck shakes at highway speed']; ck(title + ' effects/lamps', NONE.includes(title) || ((await get('s.effects.length + s.lamps.length')) > 0)); } 
  await panel.getByRole('button', { name: 'Work the problem' }).click(); await w();
  // step 1: choose right answers (known only through trial: pick all, check)
  const good = async (single) => { const sec = panel.locator('section.sec').filter({ has: p.getByRole('button', { name: 'Check', exact: true }) }).last(); const o = sec.locator('.opt'); const k = await o.count(); if (single) await o.nth(0).click(); else for (let i = 0; i < k; i++) await o.nth(i).click(); await sec.getByRole('button', { name: 'Check', exact: true }).click(); await w(300); return k; };
  await good(); ck(title + ' step2 handler', await get('!!s.pickHandler')); const part = await get('null'); await p.evaluate(() => window.__sim.app.getState().pickHandler('bumper')); await w();
  ck(title + ' part feedback', (await panel.innerText()).includes('Bumper: unlikely')); await good(); await good(); await good(true); await good(true); await w();
  const txt = await panel.innerText(); ck(title + ' finished', txt.includes('What it turned out to be')); ck(title + ' fault marked', await get('s.mark && s.mark.look') === 'fault', await get('JSON.stringify(s.mark)'));
  await panel.getByRole('button', { name: 'Hang up' }).click(); await w(); ck(title + ' cleaned', await get('s.effects.length === 0 && s.lamps.length === 0 && !s.pickHandler && !s.mark'));
}
ck('scores saved', Object.keys(await get('s.progress.calls')).length === 30, JSON.stringify(await get('s.progress.calls')));
console.log(errs, 'pass', pass, 'fail', fail); await b.close();
process.exit(fail || errs.length ? 1 : 0);
