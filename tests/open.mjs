/** Opens the finished site in Chrome for the tests. SITE=... tests another address, CHROME_PATH=... another browser. */
import { chromium } from 'playwright-core';
export async function open(w = 1440, h = 900, url = (process.env.SITE ?? 'http://localhost:4173/'), init = { lang: 'en', quality: 'low' }) {
  const b = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--no-sandbox', '--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: w, height: h } }); const errs = []; p.on('pageerror', (e) => errs.push('PAGE ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' || /Shader|WebGL.*rror/.test(m.text())) errs.push(m.text().slice(0, 600)); });
  if (init) await p.addInitScript((v) => { if (!localStorage.getItem('fnf-truck-sim-v1')) localStorage.setItem('fnf-truck-sim-v1', JSON.stringify(v)); }, init); await p.goto(url); await p.waitForFunction(() => window.__sim?.app.getState().ready, null, { timeout: 120000 }); return { b, p, errs };
}
export const rest = (p, t = 60000) => p.waitForFunction(() => { const r = window.__sim.R; return !r.tw && !window.__sim.overlay.getState().moving; }, null, { timeout: t }).catch(() => console.log('still moving'));
