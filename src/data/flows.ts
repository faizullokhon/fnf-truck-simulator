import type { SystemId, T, V3 } from '../types';

export type FlowColor = 'blue' | 'green' | 'yellow' | 'orange' | 'red' | 'purple';
export const FLOW_HEX: Record<FlowColor, string> = { blue: '#3aa0ff', green: '#35d07f', yellow: '#ffd23a', orange: '#ff8a2b', red: '#ff3b30', purple: '#b06bff' };
export interface Path { c: FlowColor; w: number; p: V3[]; closed?: boolean; label?: T }
export interface Step { t: T; d: T; paths: string[]; hi: string[]; view?: [V3, V3] }
export interface HowItWorks {
  id: string; name: T; sys: SystemId; hood?: boolean; view: [V3, V3]; solid: string[]; internal?: string[]; run?: ('engine' | 'fan' | 'turbo' | 'wheels')[];
  legend: { c: FlowColor; t: T }[]; paths: Record<string, Path>; steps: Step[];
}
const m = (p: V3[]): V3[] => p.map(([x, y, z]) => [x, y, -z] as const);

const exhaustTo1Box: V3[] = [[-0.285, 1.27, 0.395], [-0.45, 1.22, 0.42], [-0.68, 1.075, 0.56], [-0.9, 0.97, 0.66], [-1.0, 0.865, 0.71]];
const serviceL = (x: number): V3[] => [[-5.86, 0.87, -0.16], [x + 0.12, 0.84, -0.34], [x, 0.655, -0.47]];

export const FLOWS: HowItWorks[] = [
  {
    id: 'cooling', name: ['Cooling system', 'Система охлаждения'], sys: 'cooling', hood: true, view: [[2.6, 2.3, -2.7], [0.25, 1.2, 0]], run: ['fan'],
    solid: ['radiator', 'coolant-reservoir', 'radiator-cap', 'upper-radiator-hose', 'lower-radiator-hose', 'water-pump', 'thermostat', 'cooling-fan', 'fan-clutch', 'coolant-line', 'coolant-temp-sensor', 'oil-coolant-module', 'oil-cooler'],
    legend: [{ c: 'blue', t: ['Cooled coolant', 'Охлаждённый антифриз'] }, { c: 'orange', t: ['Hot coolant', 'Горячий антифриз'] }, { c: 'green', t: ['Expansion and heater lines', 'Расширение и печка'] }],
    paths: {
      block: { c: 'orange', w: 0.022, p: [[0.44, 1.07, -0.2], [0.25, 1.08, -0.05], [-0.2, 1.08, 0], [-0.6, 1.1, 0], [-0.66, 1.3, 0.05], [-0.5, 1.45, 0.05], [0, 1.46, 0], [0.4, 1.47, -0.1]] },
      upper: { c: 'orange', w: 0.022, p: [[0.4, 1.475, -0.105], [0.5, 1.478, -0.11], [0.6, 1.515, -0.17], [0.7, 1.565, -0.24], [0.83, 1.575, -0.26]] },
      core1: { c: 'orange', w: 0.014, p: [[0.856, 1.57, -0.26], [0.856, 1.55, 0], [0.856, 1.3, 0.05], [0.856, 1.1, 0]] }, core2: { c: 'blue', w: 0.014, p: [[0.856, 1.1, 0], [0.856, 0.95, -0.05], [0.856, 0.83, -0.2], [0.83, 0.83, -0.345]] },
      core3: { c: 'blue', w: 0.012, p: [[0.856, 1.5, -0.36], [0.856, 1.1, -0.37], [0.856, 0.84, -0.35]] }, core4: { c: 'blue', w: 0.012, p: [[0.856, 1.5, 0.32], [0.856, 1.1, 0.33], [0.856, 0.84, 0.2], [0.83, 0.83, -0.2]] },
      lower: { c: 'blue', w: 0.022, p: [[0.83, 0.83, -0.345], [0.68, 0.85, -0.35], [0.6, 0.93, -0.335], [0.52, 0.995, -0.305], [0.4, 1, -0.3]] },
      pump: { c: 'blue', w: 0.02, p: [[0.4, 1, -0.3], [0.42, 1.03, -0.26], [0.455, 1.07, -0.235]] },
      surge: { c: 'green', w: 0.01, p: [[0.83, 1.6, -0.38], [0.7, 1.62, -0.42], [0.3, 1.68, -0.5], [-0.1, 1.77, -0.62], [-0.24, 1.77, -0.655]] }, fill: { c: 'green', w: 0.012, p: [[-0.3, 1.535, -0.6], [-0.28, 1.44, -0.58], [-0.02, 1.28, -0.5], [0.2, 1.03, -0.43], [0.34, 1, -0.35]] },
      heat: { c: 'green', w: 0.01, p: [[0, 1.27, -0.31], [-0.02, 1.36, -0.42], [-0.2, 1.52, -0.46], [-0.53, 1.52, -0.42]] },
    },
    steps: [
      { t: ['The pump pushes', 'Помпа качает'], d: ['The water pump, driven by a belt, pushes coolant into the engine block.', 'Помпа от ремня гонит антифриз в блок двигателя.'], paths: ['pump', 'block'], hi: ['water-pump'] },
      { t: ['The engine heats it', 'Двигатель нагревает'], d: ['Coolant flows around the cylinders and the head and takes heat away.', 'Антифриз омывает цилиндры и ГБЦ и забирает тепло.'], paths: ['block'], hi: ['coolant-temp-sensor'] },
      { t: ['Up to the radiator', 'В радиатор'], d: ['Hot coolant leaves through the upper hose. If this hose bursts, the system empties in seconds.', 'Горячий антифриз идёт через верхний патрубок. Если он лопнет, система опустеет за секунды.'], paths: ['block', 'upper', 'core1'], hi: ['upper-radiator-hose'] },
      { t: ['Air takes the heat', 'Воздух забирает тепло'], d: ['Air from driving, or from the fan, cools the thin radiator tubes.', 'Встречный воздух или вентилятор охлаждает трубки радиатора.'], paths: ['core1', 'core2', 'core3', 'core4'], hi: ['radiator', 'cooling-fan'] },
      { t: ['The thermostat decides', 'Термостат решает'], d: ['On this engine the thermostat sits on the inlet side. Cold engine: it stays closed so the engine warms up. Hot engine: it opens and lets cooled coolant in.', 'На этом двигателе термостат стоит на входе. Холодный двигатель: закрыт, идёт прогрев. Горячий: открыт, входит охлаждённый антифриз.'], paths: ['core2', 'lower', 'pump'], hi: ['thermostat', 'lower-radiator-hose'] },
      { t: ['The surge tank', 'Расширительный бачок'], d: ['Hot coolant expands. The tank gives it room, and the pressure cap keeps it from boiling. Never open the cap hot.', 'Горячий антифриз расширяется. Бачок даёт место, крышка держит давление. Горячую крышку не открывать.'], paths: ['surge', 'fill', 'heat'], hi: ['coolant-reservoir', 'radiator-cap'] },
    ],
  },
  {
    id: 'turbo', name: ['Turbocharger and intake air', 'Турбина и впуск'], sys: 'intake', hood: true, view: [[2.5, 2.4, 2.6], [0.2, 1.3, 0]], run: ['turbo'],
    solid: ['air-filter-housing', 'intake-pipe', 'turbocharger', 'boost-hose', 'hose-clamp', 'charge-air-cooler', 'intake-manifold', 'exhaust-manifold', 'exhaust-pipe', 'boost-sensor'], internal: ['turbo-rotor', 'air-filter'],
    legend: [{ c: 'blue', t: ['Fresh and cooled air', 'Свежий и охлаждённый воздух'] }, { c: 'orange', t: ['Exhaust and hot boost air', 'Выхлоп и горячий наддув'] }],
    paths: {
      fresh: { c: 'blue', w: 0.034, p: [[-0.4, 1.78, 0.72], [-0.32, 1.8, 0.45], [-0.26, 1.8, 0.2], [0.005, 1.795, 0.24], [0.17, 1.735, 0.3], [0.285, 1.46, 0.41], [0.16, 1.272, 0.396], [0.0, 1.27, 0.395]] },
      exh: { c: 'orange', w: 0.03, p: [[0.3, 1.455, 0.262], [-0.05, 1.455, 0.268], [-0.2, 1.43, 0.285], [-0.2, 1.37, 0.385], [-0.2, 1.3, 0.43]] }, exh2: { c: 'orange', w: 0.03, p: [[-0.53, 1.455, 0.262], [-0.3, 1.455, 0.265], [-0.2, 1.42, 0.3]] },
      out: { c: 'orange', w: 0.032, p: exhaustTo1Box },
      hot: { c: 'orange', w: 0.03, p: [[-0.035, 1.27, 0.47], [-0.035, 1.175, 0.475], [0.03, 1.075, 0.485], [0.2, 1.07, 0.505], [0.45, 1.08, 0.56], [0.66, 1.1, 0.625], [0.8, 1.105, 0.635], [0.915, 1.1, 0.562]] },
      cac: { c: 'blue', w: 0.026, p: [[0.935, 1.1, 0.48], [0.935, 1.2, 0.2], [0.935, 1.2, -0.2], [0.935, 1.22, -0.48]] }, cac2: { c: 'blue', w: 0.018, p: [[0.935, 1.35, 0.44], [0.935, 1.38, 0], [0.935, 1.35, -0.44]] }, cac3: { c: 'blue', w: 0.018, p: [[0.935, 1.02, 0.44], [0.935, 1, 0], [0.935, 1.02, -0.44]] },
      cold: { c: 'blue', w: 0.03, p: [[0.915, 1.22, -0.562], [0.8, 1.25, -0.62], [0.66, 1.33, -0.565], [0.55, 1.43, -0.46], [0.415, 1.525, -0.312], [0.28, 1.53, -0.275], [-0.55, 1.53, -0.275]] },
    },
    steps: [
      { t: ['Exhaust turns the turbine', 'Газы крутят турбину'], d: ['Hot exhaust leaves the cylinders and spins the turbine wheel on its way out.', 'Горячие газы выходят из цилиндров и крутят турбинное колесо.'], paths: ['exh', 'exh2', 'out'], hi: ['turbo-rotor', 'exhaust-manifold'], view: [[0.6, 1.9, 1.9], [-0.2, 1.35, 0.3]] },
      { t: ['Fresh air comes in', 'Входит свежий воздух'], d: ['On the same shaft, the compressor wheel pulls air through the filter. A dirty filter chokes the engine.', 'На том же валу компрессорное колесо тянет воздух через фильтр. Грязный фильтр душит двигатель.'], paths: ['fresh'], hi: ['air-filter', 'intake-pipe'] },
      { t: ['Air is squeezed and gets hot', 'Воздух сжимается и греется'], d: ['Compressed air runs through the hot-side pipe to the front of the truck.', 'Сжатый воздух идёт по горячей трубе вперёд.'], paths: ['hot'], hi: ['boost-hose', 'hose-clamp'] },
      { t: ['The charge air cooler', 'Интеркулер'], d: ['Outside air cools it. Cool air is denser, so each cylinder gets more oxygen.', 'Наружный воздух охлаждает его. Холодный воздух плотнее, в цилиндры попадает больше кислорода.'], paths: ['cac', 'cac2', 'cac3'], hi: ['charge-air-cooler'], view: [[3.4, 2.3, 1.2], [0.6, 1.2, 0]] },
      { t: ['Into the engine', 'В двигатель'], d: ['Cold-side pipe to the intake manifold. A popped boot anywhere here means a bang and no power.', 'По холодной трубе во впускной коллектор. Слетел патрубок: хлопок и нет тяги.'], paths: ['cold'], hi: ['intake-manifold'], view: [[2.3, 2.4, -2.6], [0.1, 1.3, 0]] },
    ],
  },
  {
    id: 'engine', name: ['Four-stroke diesel cycle', 'Четыре такта дизеля'], sys: 'engine', hood: true, view: [[0.25, 1.75, -2.35], [-0.1, 1.25, 0]], run: ['engine'],
    solid: ['pulley'], internal: ['piston', 'connecting-rod', 'crankshaft', 'camshaft', 'valve', 'fuel-injector', 'cylinder-liner', 'flywheel'],
    legend: [{ c: 'blue', t: ['Intake: air comes in', 'Впуск: входит воздух'] }, { c: 'yellow', t: ['Compression', 'Сжатие'] }, { c: 'red', t: ['Power: fuel burns', 'Рабочий ход: горит топливо'] }, { c: 'orange', t: ['Exhaust', 'Выпуск'] }],
    paths: {},
    steps: [
      { t: ['Intake', 'Впуск'], d: ['Intake valves open, the piston goes down, and cooled boost air fills the cylinder.', 'Впускные клапаны открыты, поршень идёт вниз, цилиндр заполняет охлаждённый воздух.'], paths: [], hi: ['valve'] },
      { t: ['Compression', 'Сжатие'], d: ['All valves close, the piston rises and squeezes the air until it is hot enough to light diesel. There are no spark plugs.', 'Клапаны закрыты, поршень идёт вверх и сжимает воздух до температуры воспламенения. Свечей зажигания нет.'], paths: [], hi: ['piston'] },
      { t: ['Power', 'Рабочий ход'], d: ['The injector sprays fuel. It burns and drives the piston down. This stroke moves the truck.', 'Форсунка впрыскивает топливо. Оно горит и толкает поршень вниз. Этот такт двигает грузовик.'], paths: [], hi: ['fuel-injector', 'connecting-rod'] },
      { t: ['Exhaust', 'Выпуск'], d: ['Exhaust valves open and the rising piston pushes the gas out to the turbo.', 'Выпускные клапаны открыты, поршень выталкивает газы к турбине.'], paths: [], hi: ['valve', 'camshaft'] },
      { t: ['Six cylinders in turn', 'Шесть цилиндров по очереди'], d: ['The cylinders fire in the order 1-5-3-6-2-4, so one is always pushing. A dead injector leaves a gap that drivers feel as a miss.', 'Порядок работы 1-5-3-6-2-4, один цилиндр всегда толкает. Мёртвая форсунка даёт провал: «троит».'], paths: [], hi: ['crankshaft'] },
    ],
  },
  {
    id: 'brakes', name: ['Air brakes: service and spring', 'Тормоза: рабочие и стояночные'], sys: 'brakes', view: [[-1.4, 3.6, -5.2], [-3.4, 0.8, 0]],
    solid: ['air-compressor', 'air-governor', 'air-dryer', 'air-tank', 'brake-chamber', 'spring-brake', 'slack-adjuster', 's-cam', 'brake-rotor', 'brake-caliper', 'pedals', 'parking-brake', 'trailer-air-supply', 'air-pressure-gauge', 'abs-modulator', 'tractor-protection-valve', 'glad-hand', 'emergency-line', 'service-line'], internal: ['brake-shoe', 'brake-pad'],
    legend: [{ c: 'blue', t: ['Compressed air (supply)', 'Сжатый воздух (запас)'] }, { c: 'green', t: ['Brake pedal pressed', 'Нажата педаль'] }, { c: 'yellow', t: ['Air holding the spring brakes off', 'Воздух держит стояночные отпущенными'] }, { c: 'red', t: ['Spring brakes applied', 'Стояночные включены'] }],
    paths: {
      make: { c: 'blue', w: 0.016, p: [[-0.545, 1.2, -0.44], [-0.62, 1.16, -0.52], [-0.76, 1, -0.505], [-0.92, 0.885, -0.5], [-0.98, 0.86, -0.545]] },
      store: { c: 'blue', w: 0.016, p: [[-0.98, 0.93, -0.5], [-1.35, 0.95, -0.41], [-2.6, 0.95, -0.41], [-3.9, 0.95, -0.41], [-4.02, 0.8, -0.52], [-4.2, 0.6, -0.6], [-4.6, 0.6, -0.6]] },
      store2: { c: 'blue', w: 0.016, p: [[-3.9, 0.95, -0.41], [-4.05, 0.96, 0], [-4.02, 0.88, 0.46], [-4.2, 0.5, 0.6], [-4.6, 0.5, 0.6]] },
      dash: { c: 'blue', w: 0.012, p: [[-4.1, 0.92, -0.42], [-2.6, 0.93, -0.4], [-1.3, 0.95, -0.4], [-0.9, 1.15, -0.45], [-0.78, 1.35, -0.48]] },
      svcF: { c: 'green', w: 0.014, p: [[-0.78, 1.35, -0.48], [-0.8, 1.1, -0.42], [-0.55, 0.93, -0.39], [-0.36, 0.8, -0.52], [-0.22, 0.66, -0.6], [-0.16, 0.6, -0.68]] }, svcFR: { c: 'green', w: 0.014, p: [[-0.8, 1.1, -0.42], [-0.7, 1.0, 0], [-0.55, 0.93, 0.39], [-0.36, 0.8, 0.52], [-0.22, 0.66, 0.6], [-0.16, 0.6, 0.68]] },
      svcM: { c: 'green', w: 0.014, p: [[-0.78, 1.3, -0.46], [-1.3, 0.93, -0.38], [-3.9, 0.93, -0.38], [-5.6, 0.9, -0.33], [-5.86, 0.87, -0.12]] },
      s1: { c: 'green', w: 0.014, p: serviceL(-5.25) }, s2: { c: 'green', w: 0.014, p: serviceL(-6.57) }, s3: { c: 'green', w: 0.014, p: m(serviceL(-5.25)) }, s4: { c: 'green', w: 0.014, p: m(serviceL(-6.57)) },
      hold1: { c: 'yellow', w: 0.013, p: [[-0.9, 1.6, -0.1], [-1.1, 1.0, -0.35], [-3.9, 0.9, -0.39], [-4.9, 0.9, -0.33], [-5.08, 0.78, -0.4], [-5.06, 0.65, -0.48]] }, hold2: { c: 'yellow', w: 0.013, p: [[-4.9, 0.9, -0.33], [-6.2, 0.9, -0.33], [-6.4, 0.78, -0.4], [-6.38, 0.65, -0.48]] }, hold3: { c: 'yellow', w: 0.013, p: [[-4.9, 0.9, -0.33], [-5.0, 0.93, 0], [-4.95, 0.9, 0.33], [-5.08, 0.78, 0.4], [-5.06, 0.65, 0.48]] }, hold4: { c: 'yellow', w: 0.013, p: [[-4.95, 0.9, 0.33], [-6.2, 0.9, 0.33], [-6.4, 0.78, 0.4], [-6.38, 0.65, 0.48]] },
    },
    steps: [
      { t: ['Make and dry the air', 'Сделать и осушить воздух'], d: ['The compressor on the engine pumps air. The governor stops it near full pressure, and the dryer removes water.', 'Компрессор качает воздух. Регулятор останавливает его при полном давлении, осушитель убирает воду.'], paths: ['make'], hi: ['air-compressor', 'air-governor', 'air-dryer'], view: [[0.4, 2.2, -2.8], [-0.75, 1.0, -0.4]] },
      { t: ['Store it', 'Запасти'], d: ['Two separate circuits, primary and secondary, keep air in tanks. Normal pressure is 100 to 120 psi.', 'Два отдельных контура хранят воздух в ресиверах. Норма 100–120 psi.'], paths: ['make', 'store', 'store2', 'dash'], hi: ['air-tank', 'air-pressure-gauge'] },
      { t: ['Service brakes: pedal down', 'Рабочий тормоз: педаль нажата'], d: ['The pedal sends air to the chambers. Rods push the slack adjusters and S-cams at the rear, and the calipers at the front. Pedal up, the air leaves with a short “psst”.', 'Педаль подаёт воздух в камеры. Штоки толкают рычаги и S-cam сзади, суппорты спереди. Отпустил педаль: воздух выходит с коротким «пшш».'], paths: ['svcF', 'svcFR', 'svcM', 's1', 's2', 's3', 's4'], hi: ['brake-chamber', 'slack-adjuster', 's-cam', 'brake-caliper'], view: [[-3.6, 1.7, -3.7], [-5.2, 0.6, -0.5]] },
      { t: ['Driving: air holds the springs back', 'В движении: воздух держит пружины'], d: ['With the yellow knob pushed in, air squeezes the strong springs so the wheels can roll.', 'Жёлтая ручка нажата: воздух сжимает мощные пружины, колёса катятся.'], paths: ['hold1', 'hold2', 'hold3', 'hold4'], hi: ['parking-brake'], view: [[-3.4, 2.6, -4.4], [-5, 0.8, 0]] },
      { t: ['Parked or air lost: springs apply', 'Стоянка или потеря воздуха: пружины включились'], d: ['Pull the knob, or lose the air, and the springs lock the drive wheels. That is why a truck with a big leak cannot move. Never open this chamber.', 'Вытянул ручку или потерял воздух: пружины блокируют ведущие колёса. Поэтому с большой утечкой грузовик не едет. Камеру не вскрывать.'], paths: [], hi: ['spring-brake'], view: [[-4.0, 1.6, -2.5], [-5.2, 0.6, -0.5]] },
    ],
  },
  {
    id: 'driveline', name: ['Drivetrain', 'Трансмиссия'], sys: 'driveline', view: [[-1.6, 3.4, -5.4], [-3.2, 0.8, 0]], run: ['wheels'],
    solid: ['transmission', 'shift-actuator', 'driveshaft', 'u-joint', 'carrier-bearing', 'differential', 'power-divider', 'interaxle-shaft', 'axle-housing', 'axle-shaft', 'wheel-hub', 'drive-tire', 'tire-tread', 'wheel-rim', 'engine-block'], internal: ['flywheel', 'clutch', 'transmission-gears', 'diff-gears', 'crankshaft'],
    legend: [{ c: 'green', t: ['Turning power (torque)', 'Крутящий момент'] }],
    paths: {
      eng: { c: 'green', w: 0.034, p: [[0.4, 0.95, 0], [-0.3, 0.95, 0], [-0.76, 0.95, 0]] }, tr: { c: 'green', w: 0.034, p: [[-0.76, 0.95, 0], [-1.2, 0.96, 0], [-1.6, 0.93, 0], [-2.1, 0.905, 0]] }, ds: { c: 'green', w: 0.034, p: [[-2.1, 0.905, 0], [-3.5, 0.875, 0], [-4.7, 0.54, 0], [-5.0, 0.54, 0]] },
      d1L: { c: 'green', w: 0.03, p: [[-5.0, 0.54, 0], [-5.22, 0.505, -0.12], [-5.25, 0.505, -0.6], [-5.25, 0.505, -1.15]] }, d1R: { c: 'green', w: 0.03, p: [[-5.0, 0.54, 0], [-5.22, 0.505, 0.12], [-5.25, 0.505, 0.6], [-5.25, 0.505, 1.15]] }, ia: { c: 'green', w: 0.03, p: [[-5.0, 0.6, 0], [-5.3, 0.6, 0], [-5.6, 0.565, 0], [-6.14, 0.54, 0], [-6.4, 0.54, 0]] },
      d2L: { c: 'green', w: 0.03, p: [[-6.4, 0.54, 0], [-6.55, 0.505, -0.12], [-6.57, 0.505, -0.6], [-6.57, 0.505, -1.15]] }, d2R: { c: 'green', w: 0.03, p: [[-6.4, 0.54, 0], [-6.55, 0.505, 0.12], [-6.57, 0.505, 0.6], [-6.57, 0.505, 1.15]] },
    },
    steps: [
      { t: ['Engine to clutch', 'Двигатель и сцепление'], d: ['The crankshaft turns the flywheel. The clutch grips it and passes power on. DT12 does this without a clutch pedal.', 'Коленвал крутит маховик. Сцепление захватывает его и передаёт мощность. В DT12 педали сцепления нет.'], paths: ['eng'], hi: ['flywheel', 'clutch'], view: [[0.2, 2.1, -3.0], [-0.7, 0.95, 0]] },
      { t: ['Transmission', 'Коробка передач'], d: ['Gears trade speed for pulling power. The computer picks the gear using air pressure to move the forks.', 'Шестерни меняют скорость на тягу. Компьютер выбирает передачу, вилки двигает воздух.'], paths: ['eng', 'tr'], hi: ['transmission-gears', 'shift-actuator'], view: [[-0.9, 2.0, -2.7], [-1.6, 0.95, 0]] },
      { t: ['Driveshaft', 'Карданный вал'], d: ['A spinning tube carries power back. U-joints let it bend as the axles move.', 'Вращающаяся труба несёт мощность назад. Крестовины дают ей изгиб.'], paths: ['ds'], hi: ['driveshaft', 'u-joint', 'carrier-bearing'] },
      { t: ['Differentials', 'Мосты'], d: ['The ring and pinion turn the power 90 degrees to the wheels. The power divider also feeds the rear axle.', 'Главная пара поворачивает мощность на 90 градусов к колёсам. Межосевой дифференциал питает вторую ось.'], paths: ['ds', 'd1L', 'd1R', 'ia'], hi: ['diff-gears', 'power-divider', 'interaxle-shaft'], view: [[-3.7, 2.4, -3.0], [-5.6, 0.6, 0]] },
      { t: ['Wheels turn', 'Колёса крутятся'], d: ['Axle shafts turn the hubs. A broken axle shaft: the engine revs and the truck stays put.', 'Полуоси крутят ступицы. Сломана полуось: двигатель ревёт, грузовик стоит.'], paths: ['d1L', 'd1R', 'ia', 'd2L', 'd2R'], hi: ['axle-shaft'], view: [[-3.7, 2.4, -4.0], [-5.8, 0.6, 0]] },
    ],
  },
  {
    id: 'aftertreatment', name: ['Aftertreatment: DOC, DPF, SCR', 'Очистка выхлопа: DOC, DPF, SCR'], sys: 'aftertreatment', view: [[0.2, 1.9, 3.7], [-1.4, 0.8, 0.5]], run: ['turbo'],
    solid: ['turbocharger', 'exhaust-pipe', 'def-doser', 'def-tank', 'def-pump', 'def-line', 'tailpipe', 'nox-sensor', 'exhaust-temp-sensor', 'dpf-pressure-sensor'], internal: ['doc', 'dpf', 'scr'],
    legend: [{ c: 'orange', t: ['Exhaust gas', 'Выхлопные газы'] }, { c: 'purple', t: ['DEF', 'DEF (мочевина)'] }, { c: 'green', t: ['Cleaned gas', 'Очищенный газ'] }, { c: 'red', t: ['Regeneration heat', 'Жар регенерации'] }],
    paths: {
      down: { c: 'orange', w: 0.036, p: exhaustTo1Box }, box1: { c: 'orange', w: 0.036, p: [[-1.0, 0.865, 0.71], [-1.2, 0.865, 0.71], [-1.5, 0.865, 0.71], [-1.76, 0.865, 0.71]] }, regen: { c: 'red', w: 0.05, p: [[-1.12, 0.865, 0.71], [-1.4, 0.865, 0.71], [-1.74, 0.865, 0.71]] },
      turn: { c: 'orange', w: 0.034, p: [[-1.76, 0.865, 0.71], [-2.02, 0.86, 0.7], [-2.14, 0.74, 0.7], [-2.05, 0.6, 0.7], [-1.98, 0.565, 0.71]] }, def: { c: 'purple', w: 0.014, p: [[-2.2, 0.7, -0.76], [-2.02, 0.96, -0.7], [-1.93, 0.985, -0.55], [-1.95, 1.02, -0.4], [-1.93, 1.03, 0], [-1.95, 1.03, 0.36], [-2.05, 1.09, 0.6], [-2.05, 0.95, 0.62]] },
      mix: { c: 'purple', w: 0.02, p: [[-2.05, 0.95, 0.62], [-2.1, 0.78, 0.68], [-2.05, 0.62, 0.7]] }, scr: { c: 'green', w: 0.034, p: [[-1.98, 0.565, 0.71], [-1.6, 0.565, 0.71], [-1.3, 0.565, 0.71], [-1.2, 0.5, 0.8], [-1.6, 0.47, 0.86], [-2.2, 0.55, 0.78], [-2.36, 0.6, 0.7], [-2.4, 0.42, 0.7], [-2.4, 0.2, 0.72]] },
    },
    steps: [
      { t: ['From the turbo', 'От турбины'], d: ['Exhaust leaves the turbo and enters the box under the passenger side of the cab.', 'Газы выходят из турбины и входят в корпус под кабиной справа.'], paths: ['down'], hi: ['exhaust-pipe'] },
      { t: ['DOC burns leftovers', 'DOC дожигает'], d: ['The first catalyst burns fuel gases and makes heat.', 'Первый катализатор дожигает остатки топлива и даёт тепло.'], paths: ['down', 'box1'], hi: ['doc'] },
      { t: ['DPF catches soot', 'DPF ловит сажу'], d: ['The filter holds soot. The pressure sensor tells the computer how full it is.', 'Фильтр держит сажу. Датчик давления сообщает, насколько он забит.'], paths: ['box1'], hi: ['dpf', 'dpf-pressure-sensor'] },
      { t: ['Regeneration', 'Регенерация'], d: ['Extra heat burns the soot off. On the highway it happens by itself. Parked, the driver starts it: away from grass, people and buildings, because the exhaust is extremely hot.', 'Дополнительный жар сжигает сажу. На трассе это идёт само. На стоянке запускает водитель: дальше от травы, людей и зданий, выхлоп очень горячий.'], paths: ['box1', 'regen'], hi: ['dpf', 'exhaust-temp-sensor'] },
      { t: ['DEF is injected', 'Впрыск DEF'], d: ['DEF from the blue-cap tank on the driver side is sprayed into the hot gas.', 'DEF из бака с синей крышкой впрыскивается в горячие газы.'], paths: ['turn', 'def', 'mix'], hi: ['def-tank', 'def-pump', 'def-doser'], view: [[-0.9, 3.4, -2.6], [-2.0, 0.8, 0]] },
      { t: ['SCR cleans NOx', 'SCR убирает NOx'], d: ['On the last catalyst NOx turns into nitrogen and water. NOx sensors check the result. A bad result starts the derate countdown.', 'На последнем катализаторе NOx становится азотом и водой. Датчики NOx проверяют. Плохой результат: отсчёт до ограничения.'], paths: ['scr'], hi: ['scr', 'nox-sensor', 'tailpipe'] },
    ],
  },
  {
    id: 'electrical', name: ['Starting and charging', 'Запуск и зарядка'], sys: 'electrical', hood: true, view: [[0.9, 3.0, -3.6], [-0.6, 1.0, -0.1]],
    solid: ['battery', 'battery-terminal', 'battery-cable', 'battery-box', 'starter', 'alternator', 'drive-belt', 'vpdm', 'ground-connection', 'mcm', 'wiring-harness', 'headlight', 'instrument-cluster'], internal: ['ssam', 'flywheel'], run: [],
    legend: [{ c: 'yellow', t: ['Battery power', 'Ток от АКБ'] }, { c: 'green', t: ['Charging from the alternator', 'Зарядка от генератора'] }, { c: 'blue', t: ['Return through ground', 'Возврат через массу'] }],
    paths: {
      crank: { c: 'yellow', w: 0.024, p: [[-1.4, 0.76, -0.87], [-1.125, 0.76, -0.87], [-1.03, 0.84, -0.62], [-0.99, 0.93, -0.47], [-0.8, 1.02, -0.4], [-0.76, 0.9, -0.25], [-0.76, 0.72, 0], [-0.72, 0.78, 0.24], [-0.6, 0.94, 0.3]] },
      gnd: { c: 'blue', w: 0.02, p: [[-0.62, 0.86, -0.27], [-0.62, 0.92, -0.33], [-0.7, 1.02, -0.4], [-0.9, 0.9, -0.44], [-1.03, 0.86, -0.48], [-1.125, 0.76, -0.64], [-1.4, 0.76, -0.64]] },
      charge: { c: 'green', w: 0.022, p: [[0.35, 1.275, 0.355], [0.24, 1.1, 0.32], [0.1, 1.02, 0.285], [-0.3, 1.02, 0.3], [-0.48, 0.98, 0.27], [-0.72, 0.78, 0.24], [-0.76, 0.72, 0], [-0.76, 0.9, -0.25], [-0.8, 1.02, -0.4], [-1.03, 0.84, -0.62], [-1.125, 0.76, -0.87], [-1.4, 0.76, -0.87]] },
      feed: { c: 'yellow', w: 0.018, p: [[-1.307, 0.749, -0.87], [-1.02, 1.0, -0.6], [-0.8, 1.18, -0.72], [-0.6, 1.35, -0.82], [-0.5, 1.5, -0.86]] }, cab: { c: 'yellow', w: 0.014, p: [[-0.5, 1.6, -0.86], [-0.6, 1.75, -0.7], [-0.8, 1.88, -0.5]] }, eng: { c: 'yellow', w: 0.012, p: [[-0.5, 1.45, -0.86], [-0.46, 1.4, -0.6], [-0.36, 1.4, -0.45], [-0.15, 1.1, -0.44], [-0.12, 1.22, -0.3]] },
      lights: { c: 'yellow', w: 0.012, p: [[-0.45, 1.5, -0.88], [0.1, 1.35, -0.95], [0.6, 1.25, -0.95], [0.95, 1.12, -0.85]] },
    },
    steps: [
      { t: ['Batteries hold power', 'АКБ хранят энергию'], d: ['Several 12-volt batteries work together. Full and at rest: 12.7 to 12.8 V. Under 12.0 V is low.', 'Несколько АКБ по 12 В работают вместе. Полные в покое: 12,7–12,8 В. Ниже 12,0 В мало.'], paths: [], hi: ['battery', 'battery-terminal'], view: [[-0.2, 1.9, -3.0], [-1.4, 0.6, -0.75]] },
      { t: ['Key on: the starter cranks', 'Ключ: стартер крутит'], d: ['A big current runs through the red cable to the starter, which turns the flywheel. One click and no crank usually means weak batteries or a bad cable.', 'Большой ток идёт по красному кабелю к стартеру, он крутит маховик. Один щелчок и тишина: обычно слабые АКБ или кабель.'], paths: ['crank', 'gnd'], hi: ['starter', 'battery-cable', 'flywheel'], view: [[-0.2, 2.4, 2.8], [-0.7, 0.9, 0]] },
      { t: ['Engine runs: the alternator takes over', 'Двигатель работает: питает генератор'], d: ['The belt turns the alternator. It charges the batteries at about 13.7 to 14.1 V and feeds the truck.', 'Ремень крутит генератор. Он заряжает АКБ, около 13,7–14,1 В, и питает грузовик.'], paths: ['charge'], hi: ['alternator', 'drive-belt'], view: [[1.9, 2.2, 2.4], [0.1, 1.1, 0.1]] },
      { t: ['Power is shared out', 'Питание расходится'], d: ['The VPDM fuse box protects each circuit: engine computer, dash, lights.', 'Блок VPDM защищает каждую цепь: блок двигателя, приборы, свет.'], paths: ['feed', 'cab', 'eng', 'lights'], hi: ['vpdm', 'mcm'], view: [[1.4, 2.7, -3.0], [-0.3, 1.3, -0.5]] },
      { t: ['Alternator fails', 'Генератор сломался'], d: ['Nothing refills the batteries. Voltage falls, lights dim, and after shutdown the truck will not start.', 'АКБ никто не заряжает. Напряжение падает, свет тускнеет, после остановки грузовик не заводится.'], paths: ['feed', 'cab', 'lights'], hi: ['alternator', 'battery'] },
    ],
  },
  {
    id: 'fuel', name: ['Fuel system', 'Топливная система'], sys: 'fuel', hood: true, view: [[0.8, 3.0, -4.4], [-1.6, 0.9, -0.2]],
    solid: ['fuel-tank', 'fuel-line', 'fuel-filter', 'fuel-water-separator', 'hp-fuel-pump', 'fuel-rail', 'fuel-level-sensor', 'tank-strap'], internal: ['fuel-injector'],
    legend: [{ c: 'green', t: ['Fuel supply', 'Подача топлива'] }, { c: 'red', t: ['High pressure: keep clear', 'Высокое давление: не трогать'] }, { c: 'blue', t: ['Return to tank', 'Обратка в бак'] }],
    paths: {
      sup: { c: 'green', w: 0.018, p: [[-3.05, 0.6, -0.77], [-3.05, 0.99, -0.72], [-2.9, 0.97, -0.46], [-2, 0.97, -0.455], [-1.45, 0.955, -0.46], [-1.25, 0.88, -0.545]] }, sup2: { c: 'green', w: 0.018, p: [[-1.2, 0.9, -0.5], [-0.95, 0.97, -0.455], [-0.6, 1.02, -0.44], [-0.32, 1.1, -0.42], [-0.3, 1.25, -0.375]] },
      hp0: { c: 'green', w: 0.014, p: [[-0.3, 1.25, -0.375], [-0.4, 1.28, -0.36], [-0.47, 1.28, -0.345]] }, hp: { c: 'red', w: 0.012, p: [[-0.505, 1.385, -0.345], [-0.52, 1.42, -0.33], [-0.6, 1.43, -0.26], [-0.55, 1.412, -0.222], [0.3, 1.412, -0.222]] }, inj: { c: 'red', w: 0.008, p: [[0.3, 1.44, -0.222], [0.31, 1.53, -0.18], [0.3, 1.5, 0], [0.3, 1.38, 0]] },
      ret: { c: 'blue', w: 0.014, p: [[-0.3, 1.08, -0.4], [-0.62, 1, -0.46], [-1, 0.985, -0.47], [-2, 0.985, -0.47], [-3.1, 0.985, -0.47], [-3.2, 1.01, -0.6], [-3.2, 0.7, -0.77]] },
    },
    steps: [
      { t: ['Tank to separator', 'Бак и сепаратор'], d: ['Suction pulls fuel from the tank. The separator drops the water out.', 'Топливо всасывается из бака. Сепаратор отделяет воду.'], paths: ['sup'], hi: ['fuel-tank', 'fuel-water-separator'] },
      { t: ['Filters', 'Фильтры'], d: ['Two filters on the driver side of the engine clean it. In deep cold, diesel can gel and plug them.', 'Два фильтра со стороны водителя чистят топливо. В сильный мороз дизель густеет и забивает их.'], paths: ['sup', 'sup2'], hi: ['fuel-filter'], view: [[0.7, 2.0, -2.6], [-0.3, 1.25, -0.2]] },
      { t: ['High pressure', 'Высокое давление'], d: ['The pump feeds the rail at a pressure that can cut skin. Nobody touches a leaking line.', 'Насос подаёт топливо в рампу под давлением, которое режет кожу. Текущую трубку не трогать.'], paths: ['hp0', 'hp'], hi: ['hp-fuel-pump', 'fuel-rail'], view: [[0.5, 1.9, -2.3], [-0.2, 1.35, -0.2]] },
      { t: ['Injectors', 'Форсунки'], d: ['The computer opens each injector for a few thousandths of a second.', 'Компьютер открывает форсунку на тысячные доли секунды.'], paths: ['hp', 'inj'], hi: ['fuel-injector'], view: [[0.9, 2.1, -1.9], [-0.05, 1.45, 0]] },
      { t: ['Return', 'Обратка'], d: ['Extra fuel goes back to the tank and carries heat away.', 'Лишнее топливо возвращается в бак и уносит тепло.'], paths: ['ret'], hi: ['fuel-line'] },
    ],
  },
];
