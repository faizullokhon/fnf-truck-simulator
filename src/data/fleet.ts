import type { T } from '../types';

export type MakeId = 'freightliner' | 'volvo' | 'international' | 'kenworth' | 'peterbilt';
/** One body generation. `body` is the GLB in public/models, `years` are model years sold in the US. */
export interface Generation {
  id: string; make: MakeId; model: string; name: T; body: string; years: number[]; engine: 'dd15' | 'd13' | 'mx13' | 'a26'; engines: T;
  /** How to tell it from the other generations in a photo. */
  tells: T[];
  /** What a person trained on the 2020 Cascadia has to know about this one. */
  differs: T[]; src: string[];
}
const span = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const GENERATIONS: Generation[] = [
  {
    id: 'cascadia-new', make: 'freightliner', model: 'Cascadia', name: ['New Cascadia (4th generation)', 'New Cascadia (4-е поколение)'], body: 'cascadia-2020', years: span(2018, 2025), engine: 'dd15', engines: ['Detroit DD15 or DD13, some Cummins X15', 'Detroit DD15 или DD13, иногда Cummins X15'],
    tells: [['Sloped hood, slim lamps with a light bar on top', 'Наклонный капот, узкие фары с полосой света сверху'], ['Dash wraps around the driver, buttons on the steering wheel', 'Панель огибает водителя, кнопки на руле']],
    differs: [['This is the training truck. Small things still change with the order: disc or drum brakes, bumper, mirrors.', 'Это учебный грузовик. Мелочи зависят от заказа: дисковые или барабанные тормоза, бампер, зеркала.'], ['2021–2025 DD15 engines can get the 2026 DEF software: the last speed limit is 25 mph, not 5.', 'DD15 2021–2025 годов могут получить прошивку DEF 2026 года: последнее ограничение 25 миль/ч, а не 5.']], src: ['NC-DM', 'HDT-2018', 'DTNA-DEF'],
  },
  {
    id: 'cascadia-classic', make: 'freightliner', model: 'Cascadia', name: ['Cascadia and Cascadia Evolution (old body)', 'Cascadia и Cascadia Evolution (старый кузов)'], body: 'cascadia-classic', years: span(2015, 2019), engine: 'dd15', engines: ['Detroit DD15 or DD13, Cummins ISX15', 'Detroit DD15 или DD13, Cummins ISX15'],
    tells: [['Wide flat grille with a few heavy bars, tall lamps', 'Широкая плоская решётка, крупные планки, высокие фары'], ['Older square dash', 'Старая прямая панель']],
    differs: [['Freightliner kept building this body for about two years after the new one arrived. A 2018 and some 2019 trucks can be either one.', 'Freightliner выпускал этот кузов ещё около двух лет после нового. 2018 и часть 2019 годов бывают и такими, и такими.'], ['Modules, fuse box and dash are different. Ask for a photo before you name a location.', 'Блоки, предохранители и панель другие. Просите фото, прежде чем называть место.']], src: ['FO-2018'],
  },
  {
    id: 'cascadia-5', make: 'freightliner', model: 'Cascadia', name: ['Cascadia, 5th generation', 'Cascadia, 5-е поколение'], body: 'cascadia-2026', years: [2026], engine: 'dd15', engines: ['Detroit DD13 or DD15, Cummins X15', 'Detroit DD13 или DD15, Cummins X15'],
    tells: [['New hood, big lower grille, vertical slots in the bumper corners', 'Новый капот, большая нижняя решётка, вертикальные щели по углам бампера'], ['Small cameras above the doors if ordered with MirrorCam', 'Маленькие камеры над дверями, если заказан MirrorCam']],
    differs: [['More radars and cameras. After front-end or windshield work ask the shop about calibration.', 'Больше радаров и камер. После ремонта переда или лобового спросите сервис о калибровке.'], ['New trucks leave the factory with the 25 mph DEF limit.', 'Новые машины идут с завода с лимитом DEF 25 миль/ч.']], src: ['CCJ-5G', 'FM-2026', 'DTNA-DEF'],
  },
  {
    id: 'vnl-2018', make: 'volvo', model: 'VNL', name: ['VNL 740, 760, 860', 'VNL 740, 760, 860'], body: 'vnl-2018', years: span(2018, 2024), engine: 'd13', engines: ['Volvo D13, some Cummins X15', 'Volvo D13, иногда Cummins X15'],
    tells: [['Six-sided grille, raised line along the hood, V-shaped light in the lamps', 'Шестигранная решётка, ребро по капоту, V-образный свет в фарах'], ['Five-inch color display between the gauges', 'Цветной экран 5 дюймов между приборами']],
    differs: [['Gearbox is the Volvo I-Shift, not the DT12.', 'Коробка Volvo I-Shift, а не DT12.'], ['Volvo dealer software reads the codes, not Detroit.', 'Коды читает программа Volvo, а не Detroit.'], ['Early 2018 trucks can still be the older VNL 670 body.', 'Ранние 2018 ещё бывают в старом кузове VNL 670.']], src: ['FW-VNL', 'CCJ-760', 'VOLVO-BBI'],
  },
  {
    id: 'vnl-old', make: 'volvo', model: 'VNL', name: ['VNL 630, 670, 780 (older body)', 'VNL 630, 670, 780 (старый кузов)'], body: 'vnl-2004', years: span(2015, 2018), engine: 'd13', engines: ['Volvo D13, Cummins ISX15', 'Volvo D13, Cummins ISX15'],
    tells: [['Rounder nose, smaller grille, large lamps', 'Круглый нос, небольшая решётка, крупные фары']],
    differs: [['I-Shift was standard with Volvo engines from 2013, but some trucks have a manual gearbox. Ask the driver.', 'С 2013 года I-Shift шёл в стандарте с моторами Volvo, но бывает и механика. Спросите водителя.']], src: ['CCJ-760', 'VOLVO-VNL'],
  },
  {
    id: 'vnl-2025', make: 'volvo', model: 'VNL', name: ['All-new VNL', 'Новый VNL'], body: 'vnl-2025', years: [2025, 2026], engine: 'd13', engines: ['Volvo D13 only', 'Только Volvo D13'],
    tells: [['Wedge-shaped cab, thin lamps, no visor', 'Клиновидная кабина, тонкие фары, нет козырька']],
    differs: [['It has a 24-volt battery system. Never jump-start it from a 12-volt truck without the maker’s instructions.', 'Здесь 24-вольтовая система. Не прикуривать от 12-вольтового грузовика без инструкции производителя.'], ['Volvo calls it about 90% new: assume parts are in other places.', 'Volvo говорит, что он новый на 90%: считайте, что детали стоят иначе.'], ['Volvo trucks built since May 2026 have the 25 mph DEF limit.', 'У Volvo с мая 2026 года лимит DEF 25 миль/ч.']], src: ['TT-VNL', 'CCJ-VNL', 'TT-24V', 'TT-VDEF'],
  },
  {
    id: 'lt', make: 'international', model: 'LT', name: ['LT Series', 'LT Series'], body: 'lt-2018', years: span(2018, 2023), engine: 'a26', engines: ['Cummins X15 or International A26', 'Cummins X15 или International A26'],
    tells: [['Grille with dark horizontal bars, wide at the top', 'Решётка с тёмными планками, широкая сверху']],
    differs: [['Most LT trucks were ordered with the Cummins X15. Ask which engine before calling a dealer.', 'Чаще LT заказывали с Cummins X15. Уточните двигатель до звонка дилеру.']], src: ['TT-LT', 'CCJ-LT'],
  },
  {
    id: 'lt-new', make: 'international', model: 'LT', name: ['LT Series, updated front', 'LT Series, новый перёд'], body: 'lt-2024', years: [2024, 2025, 2026], engine: 'a26', engines: ['International S13 or Cummins X15', 'International S13 или Cummins X15'],
    tells: [['New bumper and grille on the same cab', 'Новый бампер и решётка на той же кабине']],
    differs: [['The S13 comes as one package with its own 14-speed gearbox and its own exhaust system.', 'S13 идёт комплектом со своей 14-ступенчатой коробкой и своей системой выхлопа.']], src: ['CCJ-LT', 'HDT-LT'],
  },
  {
    id: 'prostar', make: 'international', model: 'ProStar', name: ['ProStar', 'ProStar'], body: 'prostar', years: [2015, 2016, 2017], engine: 'a26', engines: ['Cummins ISX15 or Navistar 13-liter', 'Cummins ISX15 или Navistar 13 л'],
    tells: [['Bright bars in a grille that narrows down', 'Яркие планки, решётка сужается книзу']],
    differs: [['The LT replaced it from the 2018 model year. Cabs look alike, parts do not always match.', 'С 2018 модельного года его сменил LT. Кабины похожи, детали не всегда подходят.']], src: ['TT-LT', 'HDT-LTD'],
  },
  {
    id: 't680', make: 'kenworth', model: 'T680', name: ['T680', 'T680'], body: 't680-2013', years: span(2015, 2021), engine: 'mx13', engines: ['PACCAR MX-13 or Cummins', 'PACCAR MX-13 или Cummins'],
    tells: [['Tall upright grille in a bright frame', 'Высокая решётка в яркой рамке']],
    differs: [['On the PACCAR MX-13 the oil filter and oil cooler are on the passenger side, next to the turbo.', 'У PACCAR MX-13 масляный фильтр и маслоохладитель на стороне пассажира, рядом с турбиной.']], src: ['CCJ-T680', 'MX13-OM'],
  },
  {
    id: 't680-ng', make: 'kenworth', model: 'T680', name: ['T680 Next Generation', 'T680 Next Generation'], body: 't680-2022', years: span(2022, 2026), engine: 'mx13', engines: ['PACCAR MX-13 or Cummins', 'PACCAR MX-13 или Cummins'],
    tells: [['Hood is 8 inches narrower, long thin lamps', 'Капот уже на 8 дюймов, длинные тонкие фары'], ['15-inch digital dash instead of gauges', 'Цифровая панель 15 дюймов вместо стрелок'], ['Long turn-signal light at the back edge of the hood', 'Длинный поворотник на заднем крае капота']],
    differs: [['All gauges are on a screen. Ask for a photo of the screen, it can also run a check of 13 systems.', 'Все приборы на экране. Просите фото экрана, он умеет проверять 13 систем.'], ['PACCAR also offers the 25 mph DEF update for trucks built after 2018.', 'У PACCAR тоже есть обновление DEF до 25 миль/ч для машин, выпущенных после 2018 года.']], src: ['HDT-T680', 'FE-T680', 'FW-PDEF', 'MX13-OM'],
  },
  {
    id: '579', make: 'peterbilt', model: '579', name: ['Model 579', 'Model 579'], body: '579-2013', years: span(2015, 2021), engine: 'mx13', engines: ['PACCAR MX-13 or Cummins', 'PACCAR MX-13 или Cummins'],
    tells: [['Shield-shaped bright grille, rounded lamps', 'Яркая решётка-щит, скруглённые фары']],
    differs: [['Same cab family and engines as the Kenworth T680, so shop advice is often shared.', 'Одно семейство кабин и моторов с Kenworth T680, поэтому советы часто общие.'], ['On the MX-13 the oil filter is on the passenger side.', 'У MX-13 масляный фильтр на стороне пассажира.']], src: ['FW-579', 'MX13-OM'],
  },
  {
    id: '579-new', make: 'peterbilt', model: '579', name: ['New Model 579', 'Новый Model 579'], body: '579-2022', years: span(2022, 2026), engine: 'mx13', engines: ['PACCAR MX-13 or Cummins', 'PACCAR MX-13 или Cummins'],
    tells: [['Narrower three-piece hood, sharp lamps', 'Узкий капот из трёх частей, острые фары'], ['15-inch digital dash', 'Цифровая панель 15 дюймов']],
    differs: [['The hood is made of three pieces. After a small hit ask if one piece can be changed.', 'Капот из трёх частей. После мелкого удара спросите, можно ли сменить одну часть.'], ['PACCAR also offers the 25 mph DEF update for trucks built after 2018.', 'У PACCAR тоже есть обновление DEF до 25 миль/ч для машин, выпущенных после 2018 года.']], src: ['CCJ-579', 'FW-579', 'FW-PDEF', 'MX13-OM'],
  },
];
export const GEN = Object.fromEntries(GENERATIONS.map((g) => [g.id, g])) as Record<string, Generation>;
export const MAKES: { id: MakeId; name: string; units: number; note: T }[] = [
  { id: 'freightliner', name: 'Freightliner', units: 56, note: ['55 Cascadias, plus 1 Freightliner without a model in our list', '55 Cascadia и ещё 1 Freightliner без модели в нашем списке'] },
  { id: 'volvo', name: 'Volvo', units: 12, note: ['Years are missing in our list', 'Годов нет в нашем списке'] }, { id: 'international', name: 'International', units: 3, note: ['Years are missing in our list', 'Годов нет в нашем списке'] },
  { id: 'kenworth', name: 'Kenworth', units: 2, note: ['Years are missing in our list', 'Годов нет в нашем списке'] }, { id: 'peterbilt', name: 'Peterbilt', units: 1, note: ['Year is missing in our list', 'Года нет в нашем списке'] },
];
/** FNF fleet list: Cascadias by model year. The other makes came without years. */
export const CASCADIA_UNITS: Record<number, number> = { 2015: 1, 2016: 2, 2017: 5, 2018: 4, 2019: 10, 2020: 13, 2021: 3, 2022: 11, 2023: 5, 2026: 1 };

/** Sides that differ from the training engine, only where a maker's manual says so. */
export const ENGINE_NOTES: Record<Generation['engine'], { name: string; parts: Record<string, T> } | null> = {
  dd15: null,
  d13: { name: 'Volvo D13', parts: { 'oil-filter': ['On the Volvo D13 the oil filters are on the passenger side.', 'У Volvo D13 масляные фильтры на стороне пассажира.'], alternator: ['On the Volvo D13 the alternator is on the driver side.', 'У Volvo D13 генератор на стороне водителя.'], 'ac-compressor': ['On the Volvo D13 the AC compressor is on the driver side.', 'У Volvo D13 компрессор кондиционера на стороне водителя.'], transmission: ['This truck has the Volvo I-Shift, not the DT12.', 'Здесь коробка Volvo I-Shift, а не DT12.'] } },
  mx13: { name: 'PACCAR MX-13', parts: { 'oil-filter': ['On the PACCAR MX-13 the oil filter is on the passenger side.', 'У PACCAR MX-13 масляный фильтр на стороне пассажира.'], 'oil-cooler': ['On the PACCAR MX-13 the oil cooler is on the passenger side.', 'У PACCAR MX-13 маслоохладитель на стороне пассажира.'], transmission: ['This truck has a PACCAR or Eaton gearbox, not the DT12.', 'Здесь коробка PACCAR или Eaton, а не DT12.'] } },
  a26: { name: 'International or Cummins engine', parts: { transmission: ['This truck has an Eaton or International gearbox, not the DT12.', 'Здесь коробка Eaton или International, а не DT12.'] } },
};
const POWER = new Set(['engine', 'cooling', 'fuel', 'intake', 'aftertreatment']);
export function engineNote(gen: Generation, part: string, sys: string): T | null {
  const e = ENGINE_NOTES[gen.engine]; if (!e) return null; if (e.parts[part]) return e.parts[part];
  return POWER.has(sys) ? [`The model shows a Detroit DD15. This truck has a different engine, so ask for a photo before you name the exact place.`, `На модели Detroit DD15. В этом грузовике другой двигатель, просите фото, прежде чем называть точное место.`] : null;
}

/** VIN rules from 49 CFR 565.15: 17 characters, no I, O or Q, check digit in position 9, model year in position 10. */
const YEARS: Record<string, number> = { F: 2015, G: 2016, H: 2017, J: 2018, K: 2019, L: 2020, M: 2021, N: 2022, P: 2023, R: 2024, S: 2025, T: 2026, V: 2027 };
const WMI: [RegExp, MakeId][] = [[/^(1F[UV]|3A[KL])/, 'freightliner'], [/^4V[1-6]/, 'volvo'], [/^[123]H[ST]/, 'international'], [/^([123]XK|3WK|1NK)/, 'kenworth'], [/^([123]XP|[123]NP)/, 'peterbilt']];
export interface VinResult { ok: boolean; problem?: T; year?: number; make?: MakeId; gens: Generation[]; checked: boolean }
export function readVin(raw: string): VinResult {
  const v = raw.toUpperCase().replace(/[\s-]/g, ''), none = { ok: false, gens: [], checked: false };
  if (/[IOQ]/.test(v)) return { ...none, problem: ['A VIN never has the letters I, O or Q. Check for 1 and 0.', 'В VIN не бывает букв I, O и Q. Проверьте 1 и 0.'] };
  if (v.length !== 17) return { ...none, problem: [`A VIN has 17 characters. This one has ${v.length}.`, `В VIN 17 символов. Здесь ${v.length}.`] };
  const W = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2], val = (c: string) => (/\d/.test(c) ? +c : ({ A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 } as Record<string, number>)[c] ?? 0);
  const m = [...v].reduce((a, c, i) => a + val(c) * W[i], 0) % 11, checked = v[8] === (m === 10 ? 'X' : String(m)), year = YEARS[v[9]], make = WMI.find(([r]) => r.test(v))?.[1];
  const gens = GENERATIONS.filter((g) => (!make || g.make === make) && !!year && g.years.includes(year) && !!make);
  if (!checked) return { ok: false, year, make, gens, checked, problem: ['The check digit does not match, so one character is probably wrong. Compare it with the photo again.', 'Контрольная цифра не сходится, вероятно, один символ неверный. Сверьте с фото.'] };
  return { ok: true, year, make, gens, checked };
}
