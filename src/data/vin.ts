import { GENERATIONS, readVin, type Generation } from './fleet';

/** Free US government services, no key. They allow calls straight from the browser. */
const VPIC = 'https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/', RECALLS = 'https://api.nhtsa.gov/recalls/recallsByVehicle';
/** Inside a claude.ai page other websites are blocked. */
export const canLookUp = import.meta.env.MODE !== 'hosted';

export interface VinInfo { vin: string; year?: number; make: string; model: string; code: string; trim: string; kind: string; trailer: boolean; engine: string; engineName: string; fuel: string; drive: string; weight: string; plant: string; builder: string; checked: boolean; gens: Generation[]; query: { make: string; model: string } }
export interface Recall { id: string; year: string; part: string; summary: string; risk: string; fix: string; park: boolean }
export class VinError extends Error { constructor(readonly kind: 'offline' | 'unknown') { super(kind); } }

const clean = (x: unknown) => { const s = String(x ?? '').trim(); return !s || s === '0' || /^not applicable$/i.test(s) ? '' : s; };
/** "PROSTAR" becomes "Prostar". Short codes such as LT625, VNL or USA stay. Place names have no codes, so there every word changes. */
export const nice = (x: string, keep = 3) => x.replace(/[\p{L}\d.’'-]+/gu, (w) => (w === w.toUpperCase() && w.length > keep && !/\d/.test(w) ? w[0] + w.slice(1).toLowerCase() : w));
/** The year letter repeats every 30 years. Trucks and trailers on the road are almost always from the latest round. */
export function yearHint(vin: string, now = new Date().getFullYear()) { const i = 'ABCDEFGHJKLMNPRSTVWXY123456789'.indexOf(vin[9]); if (i < 0) return undefined; let y = 1980 + i; while (y + 30 <= now + 1) y += 30; return y; }
const get = async (url: string) => { let r: Response; try { r = await fetch(url, { signal: AbortSignal.timeout(15000) }); } catch { throw new VinError('offline'); } const j = await r.json().catch(() => null); if (!j || r.status >= 500) throw new VinError('offline'); return j; };

const seen = new Map<string, VinInfo>();
/** International puts a factory code in the model field (LF687, LT625) and the name people use in the series (ProStar+, LT). */
export async function lookUpVin(raw: string): Promise<VinInfo> {
  const vin = raw.toUpperCase().replace(/[\s-]/g, ''), old = seen.get(vin); if (old) return old; const hint = yearHint(vin);
  const x = ((await get(`${VPIC}${encodeURIComponent(vin)}?format=json${hint ? `&modelyear=${hint}` : ''}`)) as { Results?: Record<string, string>[] }).Results?.[0]; if (!x || (!clean(x.Make) && !clean(x.Manufacturer))) throw new VinError('unknown');
  const quick = readVin(vin), year = Number(x.ModelYear) || quick.year, make = nice(clean(x.Make)).replace(/ Truck$/, ''), listed = nice(clean(x.Model)), series = clean(x.Series).replace(/\+$/, ''), intl = /^international/i.test(make) && !!series, model = intl ? series : listed, litres = Number(x.DisplacementL), hp = clean(x.EngineHP), hp2 = clean(x.EngineHP_to), maker = clean(x.EngineManufacturer), em = clean(x.EngineModel), trailer = /trailer/i.test(x.VehicleType ?? '');
  const engineName = [maker && !em.toLowerCase().includes(maker.toLowerCase()) ? nice(maker) : '', em].filter(Boolean).join(' ');
  const info: VinInfo = {
    vin, year, make, model: model === make ? '' : model, code: intl && listed !== model ? listed : '', trim: clean(x.Trim) || clean(x.Series2), kind: trailer ? clean(x.TrailerBodyType) || 'Trailer' : clean(x.BodyClass), trailer, engineName,
    engine: [engineName, litres ? `${Math.round(litres * 10) / 10} L` : '', clean(x.EngineCylinders) && `${x.EngineCylinders} cyl`, hp && `${Math.round(+hp)}${hp2 && hp2 !== hp ? `–${Math.round(+hp2)}` : ''} hp`].filter(Boolean).join(', '),
    fuel: clean(x.FuelTypePrimary), drive: clean(x.DriveType), weight: clean(x.GVWR).replace(/\s*\(.*\)$/, ''), plant: [x.PlantCity, x.PlantState, x.PlantCountry].map(clean).filter(Boolean).map((p) => nice(p.replace(/ \(USA\)$/, ''), 0)).join(', '), builder: clean(x.Manufacturer),
    checked: quick.checked, gens: GENERATIONS.filter((g) => !!year && g.make === quick.make && g.years.includes(year) && (!model || same(g.model, model))), query: { make: clean(x.Make).replace(/ TRUCK$/, ''), model: model === 'W9 Series' ? 'W900' : model.replace(/\s*\(.*\)$/, '') },
  };
  seen.set(vin, info); return info;
}
const same = (a: string, b: string) => { const f = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, ''), p = f(a), q = f(b); return p.startsWith(q.slice(0, 4)) || q.startsWith(p); };

/** Every recall NHTSA has for this model and year. It cannot say if this one truck is affected or already repaired. */
export async function findRecalls(i: VinInfo): Promise<Recall[]> {
  if (!i.year || !i.query.model) return []; const j = (await get(`${RECALLS}?${new URLSearchParams({ make: i.query.make, model: i.query.model, modelYear: String(i.year) })}`)) as { results?: Record<string, string | boolean>[] };
  return (j.results ?? []).map((r) => { const s = (k: string) => String(r[k] ?? '').trim(), part = s('Component').split(':').map((w) => w.toLowerCase()).join(', '); return { id: s('NHTSACampaignNumber'), year: s('ReportReceivedDate').slice(-4), part: part.charAt(0).toUpperCase() + part.slice(1), summary: s('Summary'), risk: s('Consequence'), fix: s('Remedy'), park: r.parkIt === true }; }).sort((a, b) => Number(b.park) - Number(a.park) || b.year.localeCompare(a.year));
}
