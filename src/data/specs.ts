import type { T } from '../types';

export interface Row { n: T; v: T; part?: string }
export interface Table { id: string; name: T; note?: T; rows: Row[]; src: string[] }
/** Numbers people ask for on the phone. Every one is printed in a maker’s document or a US rule. */
export const NUMBERS: Table[] = [
  { id: 'air', name: ['Air and brakes', 'Воздух и тормоза'], src: ['NC-DM'], rows: [
    { n: ['Normal pressure', 'Нормальное давление'], v: ['100 to 120 psi', '100–120 psi'], part: 'air-pressure-gauge' }, { n: ['Warning lamp and buzzer', 'Лампа и зуммер'], v: ['about 70 psi', 'около 70 psi'], part: 'warning-lights' }, { n: ['Before parking brakes release', 'Чтобы отпустить стояночный'], v: ['65 psi or more', '65 psi и больше'], part: 'parking-brake' },
    { n: ['Before connecting air to a trailer', 'Перед подачей воздуха в прицеп'], v: ['100 psi or more', '100 psi и больше'], part: 'trailer-air-supply' }, { n: ['Loss in 1 minute, brakes off', 'Потеря за минуту, тормоза отпущены'], v: ['truck 2 psi, with trailer 3 psi', 'тягач 2 psi, с прицепом 3 psi'] }, { n: ['Loss in 1 minute, pedal down', 'Потеря за минуту, педаль нажата'], v: ['truck 3 psi, with trailer 4 psi', 'тягач 3 psi, с прицепом 4 psi'] } ] },
  { id: 'volt', name: ['Electricity', 'Электричество'], src: ['NC-DM', 'DDC-SVC-MAN-0189'], rows: [
    { n: ['System', 'Система'], v: ['12 volts', '12 вольт'], part: 'battery' }, { n: ['Engine running', 'Двигатель работает'], v: ['13.7 to 14.1 V', '13,7–14,1 В'], part: 'alternator' }, { n: ['Full battery, engine off', 'Полная АКБ, двигатель выключен'], v: ['12.7 to 12.8 V', '12,7–12,8 В'] }, { n: ['Low battery', 'Слабая АКБ'], v: ['under 12.0 V', 'ниже 12,0 В'] }, { n: ['Jump start, never above', 'Прикуривание, не выше'], v: ['16 V', '16 В'] } ] },
  { id: 'wheel', name: ['Tires and wheels', 'Шины и колёса'], src: ['49CFR393.75', 'NC-DM', 'GD-OM'], rows: [
    { n: ['Tread, steer tires', 'Протектор, передние'], v: ['at least 4/32 in', 'минимум 4/32 дюйма'], part: 'steer-tire' }, { n: ['Tread, drive and trailer', 'Протектор, ведущие и прицеп'], v: ['at least 2/32 in', 'минимум 2/32 дюйма'], part: 'trailer-tire' }, { n: ['Wheel nuts', 'Гайки колёс'], v: ['450 to 500 lb-ft', '450–500 lb-ft'], part: 'lug-nut' }, { n: ['Check again after a wheel was off', 'Проверить снова после снятия колеса'], v: ['after 50 to 100 miles', 'через 50–100 миль'] } ] },
  { id: 'temp', name: ['Temperature', 'Температура'], src: ['NC-DM'], rows: [ { n: ['Coolant, normal driving', 'Антифриз, обычная езда'], v: ['175 to 195 °F', '79–91 °C'], part: 'coolant-temp-gauge' } ] },
  { id: 'dd15', name: ['Detroit DD15, Gen 5', 'Detroit DD15, 5-е поколение'], note: ['Newer DD15 for highway trucks. Older engines have other numbers. The label on the engine decides.', 'Новый DD15 для магистральных грузовиков. У старых моторов другие цифры. Решает табличка на двигателе.'], src: ['DD15-G5'], rows: [
    { n: ['Size', 'Объём'], v: ['14.8 liters, 6 in line', '14,8 л, 6 в ряд'], part: 'engine-block' }, { n: ['Power', 'Мощность'], v: ['425 to 475 hp', '425–475 л.с.'] }, { n: ['Torque', 'Момент'], v: ['1,550 to 1,750 lb-ft', '1550–1750 lb-ft'] }, { n: ['Oil and filter change', 'Масло при замене с фильтром'], v: ['45 quarts (43 L)', '45 кварт (43 л)'], part: 'oil-filter' }, { n: ['Weight, dry', 'Вес, сухой'], v: ['2,718 lb', '1233 кг'] } ] },
  { id: 'dt12', name: ['Detroit DT12 gearbox', 'Коробка Detroit DT12'], src: ['DT12-TS'], rows: [ { n: ['Gears', 'Передачи'], v: ['12 forward, 4 reverse', '12 вперёд, 4 назад'], part: 'transmission' }, { n: ['Shifting', 'Переключение'], v: ['by air, no clutch pedal', 'воздухом, без педали сцепления'], part: 'shift-actuator' } ] },
];
/** Miles between services, by how the truck is used. */
export const DUTY: { id: string; name: T; what: T }[] = [
  { id: 'severe', name: ['Severe', 'Тяжёлый'], what: ['Up to 30,000 miles a year, under 5 mpg', 'До 30 000 миль в год, меньше 5 mpg'] }, { id: 'short', name: ['Short haul', 'Короткие рейсы'], what: ['30,000 to 60,000 miles a year, 5.1 to 5.9 mpg', '30 000–60 000 миль в год, 5,1–5,9 mpg'] },
  { id: 'long', name: ['Long haul', 'Дальние рейсы'], what: ['Over 60,000 miles a year, 6.0 to 6.9 mpg', 'Больше 60 000 миль в год, 6,0–6,9 mpg'] }, { id: 'best', name: ['Long haul, over 7 mpg', 'Дальние, больше 7 mpg'], what: ['Over 60,000 miles a year, over 7 mpg', 'Больше 60 000 миль в год, больше 7 mpg'] },
];
export const SERVICE: { n: T; part: string; by: [T, T, T, T] | T; src: string }[] = [
  { n: ['Engine oil and filter', 'Масло и фильтр двигателя'], part: 'oil-filter', src: 'DD15-G5', by: [['35,000 mi or 750 h', '35 000 миль или 750 ч'], ['45,000 mi or 1,000 h', '45 000 миль или 1000 ч'], ['60,000 mi', '60 000 миль'], ['75,000 mi', '75 000 миль']] },
  { n: ['Fuel filters', 'Топливные фильтры'], part: 'fuel-filter', src: 'DD15-G5', by: [['35,000 mi or 750 h', '35 000 миль или 750 ч'], ['45,000 mi', '45 000 миль'], ['60,000 mi', '60 000 миль'], ['75,000 mi', '75 000 миль']] },
  { n: ['Exhaust filter (DPF), ash', 'Фильтр выхлопа (DPF), зола'], part: 'dpf', src: 'DD15-G5', by: [['455,000 mi', '455 000 миль'], ['455,000 to 550,000 mi', '455 000–550 000 миль'], ['550,000 to 640,000 mi', '550 000–640 000 миль'], ['640,000 mi', '640 000 миль']] },
  { n: ['DEF pump filter', 'Фильтр насоса DEF'], part: 'def-pump', src: 'DD15-G5', by: ['3 years or 500,000 mi, whichever is first', '3 года или 500 000 миль, что раньше'] },
  { n: ['DT12 gearbox oil, up to 80,000 lb', 'Масло DT12, до 80 000 фунтов'], part: 'transmission', src: 'DT12-TS', by: ['400,000 mi', '400 000 миль'] },
];
export const TRAILER_SERVICE: { n: T; v: T; part: string }[] = [
  { n: ['Hub oil level and leaks', 'Масло в ступицах и течи'], v: ['before every trip', 'перед каждым рейсом'], part: 'trailer-hub' }, { n: ['Brake adjustment', 'Регулировка тормозов'], v: ['15,000 mi or twice a year', '15 000 миль или дважды в год'], part: 'trailer-slack' }, { n: ['Axle alignment', 'Выставление осей'], v: ['20,000 mi', '20 000 миль'], part: 'radius-rod' },
  { n: ['Wheel nuts and suspension bolts', 'Гайки колёс и болты подвески'], v: ['25,000 mi', '25 000 миль'], part: 'trailer-lug-nut' }, { n: ['Bearing oil', 'Масло подшипников'], v: ['yearly or 100,000 mi', 'раз в год или 100 000 миль'], part: 'trailer-bearing' }, { n: ['Landing gear grease', 'Смазка опор'], v: ['once in the first 6 months, then yearly', 'один раз в первые 6 месяцев, потом раз в год'], part: 'landing-gear' },
];
