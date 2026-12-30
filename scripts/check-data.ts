/** Cross-checks the content against the 3D model. Run: npm run check:data */
import { existsSync, readFileSync } from 'node:fs';
import { BY_ID, COMPONENTS } from '../src/data/components';
import { LAMPS, SOURCES, SYSTEMS } from '../src/data/reference';
import { FLOWS } from '../src/data/flows';
import { SCENARIOS } from '../src/data/scenarios';
import { ESTIMATES } from '../src/data/estimates';
import { FAQ, ISSUES } from '../src/data/issues';
import { TOURS } from '../src/data/tours';
import { findIssues, findParts } from '../src/data/search';
import { SAFETY } from '../src/data/training';
import { EXPLODE, VIEWS } from '../src/data/trucks';
import { CASCADIA_UNITS, ENGINE_NOTES, GENERATIONS, MAKES, readVin } from '../src/data/fleet';
import type { PartNode } from '../src/types';

const bad: string[] = [], ok = (c: unknown, m: string) => { if (!c) bad.push(m); };
const load = (n: string) => JSON.parse(readFileSync(`public/models/${n}.parts.json`, 'utf8')) as PartNode[];
const common = load('common'), ids = new Set<string>();
for (const g of GENERATIONS) {
  ok(existsSync(`public/models/${g.body}.glb`), `${g.id}: missing ${g.body}.glb`); const own = load(g.body), all = [...common, ...own], names = new Set(all.map((p) => p.n));
  ok(names.size === all.length, `${g.id}: duplicate node names`); for (const p of all) { ids.add(p.id); ok(BY_ID[p.id], `${g.id}: no text for mesh ${p.id}`); }
  for (const c of COMPONENTS) ok(all.some((p) => p.id === c.id), `${g.id}: no mesh for ${c.id}`); for (const s of g.src) ok(SOURCES.some((x) => x.id === s), `${g.id}: source ${s}`);
}
const part = (id: string, w: string) => ok(BY_ID[id] && ids.has(id), `${w}: unknown part ${id}`), src = (id: string, w: string) => ok(SOURCES.some((x) => x.id === id), `${w}: unknown source ${id}`), sys = new Set(SYSTEMS.map((x) => x.id)), calls = new Set(SCENARIOS.map((x) => x.id)), views = new Set(VIEWS.map((x) => x.id));
const pair = (x: readonly string[], w: string) => ok(x.length === 2 && x[0].trim() && x[1].trim(), `${w}: missing translation "${x[0]}"`);
for (const c of COMPONENTS) { for (const r of c.related) part(r, c.id); for (const l of c.lamps) ok(LAMPS[l], `${c.id}: lamp ${l}`); ok(sys.has(c.sys), `${c.id}: system`); for (const x of [c.name, c.location, c.purpose, c.how, c.fail, ...c.symptoms, ...c.causes]) pair(x, c.id); ok(c.symptoms.length && c.causes.length, `${c.id}: no symptoms or causes`); }
for (const f of FLOWS) { for (const p of [...f.solid, ...(f.internal ?? [])]) part(p, 'flow ' + f.id); f.steps.forEach((s, i) => { s.hi.forEach((p) => part(p, `flow ${f.id} step ${i + 1}`)); s.paths.forEach((p) => ok(f.paths[p], `flow ${f.id} step ${i + 1}: path ${p}`)); pair(s.t, f.id); pair(s.d, f.id); }); }
for (const s of SCENARIOS) { [...s.parts, s.found].forEach((p) => part(p, 'call ' + s.id)); s.lamps.forEach((l) => ok(LAMPS[l], `call ${s.id}: lamp ${l}`)); ok(views.has(s.view), `call ${s.id}: view`); ok(s.ask.some((x) => !x.ok), `call ${s.id}: no wrong question`); ok(s.parts.includes(s.found), `call ${s.id}: found part is not among the accepted parts`); }
for (const e of ESTIMATES) for (const l of e.lines) if (l.part) part(l.part, 'estimate ' + e.id);
for (const i of ISSUES) { i.parts.forEach((p) => part(p, 'issue ' + i.id)); i.src.forEach((x) => src(x, 'issue ' + i.id)); if (i.call) ok(calls.has(i.call), `issue ${i.id}: call ${i.call}`); [i.title, i.urgent, i.could, i.sendWhy, ...i.say, ...i.now, ...i.ask, ...(i.never ? [i.never] : [])].forEach((x) => pair(x, 'issue ' + i.id)); ok(sys.has(i.sys), `issue ${i.id}: system`); }
const insts = new Set(common.concat(load('cascadia-2020')).map((p) => `${p.id}#${p.inst}`));
for (const t of TOURS) { pair(t.name, 'tour'); pair(t.about, 'tour'); ok(t.stops.length <= 10, `tour ${t.id}: more than 10 stops`); for (const x of t.stops) { part(x.part, 'tour ' + t.id); pair(x.say, 'tour ' + t.id); if (x.inst) ok(insts.has(`${x.part}#${x.inst}`), `tour ${t.id}: ${x.part} has no ${x.inst}`); } }
for (const f of FAQ) { pair(f.q, 'faq'); pair(f.a, 'faq'); if (f.src) src(f.src, 'faq'); }
for (const s of SAFETY) { ok(s.a.filter((x) => x.ok).length === 1, `safety ${s.id}: needs exactly one right answer`); if (s.src) src(s.src, 'safety ' + s.id); }
for (const e of EXPLODE) for (const p of Object.keys(e.spread ?? {})) part(p, 'explode ' + e.id);
for (const e of Object.values(ENGINE_NOTES)) for (const p of Object.keys(e?.parts ?? {})) part(p, 'engine note');
ok(Object.values(CASCADIA_UNITS).reduce((a, b) => a + b, 0) === 55, 'Cascadia units do not add up to 55'); ok(MAKES.reduce((a, m) => a + m.units, 0) === 74, 'fleet does not add up to 74');
// 1M8GDM9AXKP042788 is the worked example in 49 CFR 565.15(c); the check digit has to be X.
ok(readVin('1M8GDM9AXKP042788').checked, 'VIN check digit'); ok(!readVin('1M8GDM9A1KP042788').checked, 'VIN check digit accepts a wrong VIN'); ok(readVin('1M8GDM9AXKP042788').year === 2019, 'VIN year');
// Words drivers really use have to land on the right page.
for (const [q, id] of [['no power', 'no-power'], ['broken belt', 'charging'], ['brake overheating', 'hot-wheel'], ['not building air pressure', 'air'], ['losing air', 'air'], ['won’t start', 'no-crank'], ['truck wont start', 'no-crank'], ['overheating', 'hot'], ['running hot', 'hot'], ['blew a tire', 'flat'], ['trailer lights', 'lights'], ['regen', 'regen'], ['def light', 'def'], ['check engine', 'cel'], ['oil pressure zero', 'oil-low'], ['steering heavy', 'steering'], ['не тянет', 'no-power'], ['уходит воздух', 'air'], ['не заводится', 'no-crank'], ['греется', 'hot'], ['лопнуло колесо', 'flat'], ['горит чек', 'cel']]) ok(findIssues(q).slice(0, 2).some((x) => x.id === id), `search "${q}" does not find ${id}: ${findIssues(q).slice(0, 3).map((x) => x.id)}`);
for (const [q, id] of [['mudflap', 'mud-flap'], ['glad hand', 'glad-hand'], ['gladhand', 'glad-hand'], ['турбина', 'turbocharger'], ['dryer', 'air-dryer'], ['steering gearbox', 'steering-gearbox'], ['fuse boxes', 'vpdm'], ['fuse box', 'vpdm'], ['boost hoses', 'boost-hose'], ['radiator pressure cap', 'radiator-cap'], ['wiring harnesses', 'wiring-harness'], ['brake drums and shoes', 'brake-drum'], ['disc brakes and pads', 'brake-pad'], ['red and blue glad hands', 'glad-hand'], ['trailer air supply control', 'trailer-air-supply'], ['hvac system', 'hvac-control'], ['kingpin interaction', 'kingpin'], ['dual tires', 'drive-tire'], ['electronic control modules', 'ssam']]) ok(findParts(q).slice(0, 4).some((x) => x.id === id), `part search "${q}"`);
if (bad.length) { console.error(bad.join('\n')); console.error(`${bad.length} problems`); process.exit(1); }
console.log(`ok: ${COMPONENTS.length} parts on ${GENERATIONS.length} trucks, ${FLOWS.length} systems, ${SCENARIOS.length} calls, ${ISSUES.length} problems, ${FAQ.length} questions, ${ESTIMATES.length} estimates, ${SAFETY.length} safety questions, ${SOURCES.length} sources, ${TOURS.length} tours`);
