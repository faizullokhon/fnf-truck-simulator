import type { Rig, T, V3 } from '../types';

export interface CameraPreset { id: string; name: T; pos: V3; target: V3; hood?: boolean; cabin?: boolean; rig?: Rig }
/** Moving parts and camera positions. Shared by every truck: all bodies are built on the same chassis, cab and engine. */
export interface Rigging { hood: { pivot: V3; open: number }; doors: { pivotX: number; pivotZ: number; open: number }; struts: { a: V3; b: V3 } }
export const RIG: Rigging = { hood: { pivot: [1.238, 0.866, 0], open: -54 }, doors: { pivotX: -0.955, pivotZ: 1.1, open: 62 }, struts: { a: [0.62, 1.03, 0.47], b: [0.38, 1.545, 0.66] } };
export const VIEWS: CameraPreset[] = [
  { id: 'front', name: ['Front', 'Спереди'], pos: [8.6, 1.9, 0], target: [0, 1.75, 0] },
  { id: 'driver', name: ['Driver side', 'Сторона водителя'], pos: [-3.1, 2.1, -11.6], target: [-3.1, 1.75, 0] },
  { id: 'passenger', name: ['Passenger side', 'Сторона пассажира'], pos: [-3.1, 2.1, 11.6], target: [-3.1, 1.75, 0] },
  { id: 'rear', name: ['Rear', 'Сзади'], pos: [-14.5, 2.8, 0.01], target: [-4, 1.5, 0] },
  { id: 'top', name: ['Top', 'Сверху'], pos: [-3.1, 14, 0.02], target: [-3.1, 0.8, 0] },
  { id: 'under', name: ['Underneath', 'Снизу'], pos: [-1.2, -4.6, -3.4], target: [-3.2, 0.7, 0] },
  { id: 'engine', name: ['Engine bay', 'Моторный отсек'], pos: [-0.55, 2.62, -2.75], target: [0.12, 1.2, -0.02], hood: true },
  { id: 'cabin', name: ['Driver’s cabin', 'Кабина водителя'], pos: [-1.72, 2.42, -0.46], target: [-0.9, 1.98, -0.38], cabin: true },
  { id: 'fifth', name: ['Fifth wheel', 'Седло'], pos: [-4.55, 2.55, -2.1], target: [-5.8, 1.15, 0] },
  { id: 'rearsusp', name: ['Rear suspension', 'Задняя подвеска'], pos: [-8.9, 1.55, -2.5], target: [-6.1, 0.65, 0] },
  { id: 'trans', name: ['Transmission', 'Коробка передач'], pos: [-3.3, -0.75, -1.9], target: [-1.5, 0.95, 0] },
  { id: 'emissions', name: ['Exhaust and emissions', 'Выхлоп и очистка'], pos: [-0.6, 1.2, 4.1], target: [-1.55, 0.8, 0.5] },
  { id: 'tr-tandem', rig: 'trailer', name: ['Axles and tires', 'Оси и шины'], pos: [-3.9, 1.35, -5.0], target: [-7.4, 0.7, -0.6] },
  { id: 'under', rig: 'trailer', name: ['Underneath', 'Снизу'], pos: [-4.4, -2.5, -2.1], target: [-7.2, 0.8, 0] },
  { id: 'tr-legs', rig: 'trailer', name: ['Landing gear', 'Опоры'], pos: [4.4, 1.35, -4.4], target: [1.1, 0.75, -0.5] },
  { id: 'tr-nose', rig: 'trailer', name: ['Front wall, air and plug', 'Передняя стенка, воздух и вилка'], pos: [9.4, 2.2, -2.6], target: [5.0, 1.75, 0] },
  { id: 'tr-rear', rig: 'trailer', name: ['Rear doors and lights', 'Задние двери и огни'], pos: [-17.6, 2.3, -3.6], target: [-11, 2.1, 0] },
  { id: 'tr-side', rig: 'trailer', name: ['Driver side', 'Сторона водителя'], pos: [-3, 2.6, -17.5], target: [-3, 2.0, 0] },
  { id: 'tr-front', rig: 'trailer', name: ['From the front', 'Спереди сбоку'], pos: [14.2, 3.0, -9.4], target: [-1.6, 1.8, 0] },
];
/** The first camera of each vehicle. */
export const START: Record<Rig | 'narrow', { pos: V3; target: V3 }> = { narrow: { pos: [-28.0, 4.4, -6.6], target: [-5.0, 1.75, 0] }, truck: { pos: [6.6, 2.35, -6.2], target: [-1.7, 1.55, 0] }, trailer: { pos: [-18.0, 3.0, -9.2], target: [-5.0, 1.75, 0] } };
export const viewsOf = (r: Rig) => VIEWS.filter((v) => (v.rig ?? 'truck') === r);

/** Exploded views: which assembly moves apart, which wheel ends are shown, and from which side to look. `x` keeps only parts in that range along the truck. `spread` replaces the offsets stored in the model. */
export const EXPLODE: { id: string; name: T; asm: string[]; only?: RegExp; pos: V3; target: V3; x?: [number, number]; spread?: Record<string, V3>; rig?: Rig }[] = [
  { id: 'all', name: ['Whole truck', 'Весь грузовик'], asm: [], pos: [7.5, 5.2, -10.5], target: [-2.6, 1.7, 0] },
  { id: 'engine', name: ['Engine', 'Двигатель'], asm: ['engine'], pos: [2.4, 2.1, -3.6], target: [-0.1, 1.45, 0] },
  { id: 'turbo', name: ['Turbocharger', 'Турбина'], asm: ['turbo'], pos: [0.75, 1.65, 1.75], target: [-0.12, 1.27, 0.75] },
  { id: 'cooling', name: ['Cooling package', 'Охлаждение'], asm: ['cooling'], pos: [3.9, 3.0, -3.6], target: [0.8, 1.6, 0] },
  { id: 'transmission', name: ['Transmission and clutch', 'Коробка и сцепление'], asm: ['transmission'], pos: [-1.6, 2.4, -3.6], target: [-1.7, 1.15, 0] },
  { id: 'driveline', name: ['Differential and shafts', 'Мосты и карданы'], asm: ['driveline'], pos: [-3.2, 2.3, -4.4], target: [-4.9, 0.6, 0] },
  { id: 'wheel-end', name: ['Wheel hub', 'Ступица колеса'], asm: ['wheel-end'], only: /^(L2|L2o|L2i)$/, pos: [-1.6, 2.2, -4.6], target: [-5.25, 0.5, -2.2],
    spread: { 'wheel-seal': [0, 0, 0.35], 'wheel-bearing': [0, 0, 0.12], 'wheel-hub': [0, 0, -0.35], 'wheel-stud': [0, 0, -0.35], 'axle-shaft': [0, 0, -1.05], 'drive-tire': [0, 0, -2.15], 'tire-tread': [0, 0, -2.15], 'tire-sidewall': [0, 0, -2.15], 'wheel-rim': [0, 0, -2.15], 'valve-stem': [0, 0, -2.15], 'lug-nut': [0, 0, -2.6] } },
  { id: 'brake', name: ['Drum brake (drive axle)', 'Барабанный тормоз (ведущая ось)'], asm: ['brake'], only: /^L2$/, pos: [-1.9, 1.9, -3.6], target: [-5.25, 0.5, -1.0], spread: { 'brake-spider': [0, 0, 0.1], 'brake-shoe': [0, 0, -0.45], 'brake-drum': [0, 0, -1.05], 's-cam': [-0.1, 0.1, 0.3] } },
  { id: 'brake-front', name: ['Disc brake (steer axle)', 'Дисковый тормоз (передняя ось)'], asm: ['brake'], only: /^steerL$/, pos: [2.8, 1.5, -2.6], target: [0, 0.5, -1.0], spread: { 'brake-rotor': [0, 0, -0.5], 'brake-pad': [-0.3, 0, -0.42], 'brake-caliper': [-0.42, 0.05, 0.05], 'brake-chamber': [-0.5, 0.1, 0.4] } },
  { id: 'suspension', name: ['Rear air suspension', 'Задняя пневмоподвеска'], asm: ['suspension'], x: [-9, -3], pos: [-2.6, 2.6, -5.4], target: [-5.9, 0.6, 0] },
  { id: 'suspension-front', name: ['Front leaf suspension', 'Передняя рессорная подвеска'], asm: ['suspension'], x: [-3, 3], pos: [2.8, 1.9, -3.2], target: [0, 0.6, 0] },
  { id: 'steering', name: ['Steering', 'Рулевое'], asm: ['steering'], pos: [2.6, 1.7, -3.4], target: [0, 0.85, -0.3] },
  { id: 'fifth', name: ['Fifth wheel', 'Седло'], asm: ['fifth'], pos: [-3.6, 2.7, -2.6], target: [-5.4, 1.35, 0] },
  { id: 'aftertreatment', name: ['Aftertreatment', 'Очистка выхлопа'], asm: ['aftertreatment'], pos: [0.3, 2.1, 4.3], target: [-1.4, 0.95, 1.0] },
  { id: 'tr-susp', rig: 'trailer', name: ['Tandem and springs', 'Тандем и рессоры'], asm: ['tr-susp'], pos: [-3.4, 2.9, -5.2], target: [-7.4, 0.8, 0] },
  { id: 'tr-wheel', rig: 'trailer', name: ['Wheel, hub and bearings', 'Колесо, ступица, подшипники'], asm: ['tr-wheel'], only: /^(L1|L1o|L1i)$/, pos: [-3.4, 2.0, -4.8], target: [-6.8, 0.5, -2.2],
    spread: { 'trailer-seal': [0, 0, 0.35], 'trailer-bearing': [0, 0, 0.1], 'trailer-hub': [0, 0, -0.42], 'trailer-tire': [0, 0, -1.75], 'trailer-wheel': [0, 0, -1.75], 'trailer-lug-nut': [0, 0, -2.6] } },
  { id: 'tr-brake', rig: 'trailer', name: ['Drum brake', 'Барабанный тормоз'], asm: ['tr-brake'], only: /^L1$/, pos: [-3.7, 1.8, -3.6], target: [-6.8, 0.6, -0.9], spread: { 'trailer-shoe': [0, 0, -0.45], 'trailer-drum': [0, 0, -1.05], 'trailer-cam': [-0.1, 0.05, 0.15] } },
];
