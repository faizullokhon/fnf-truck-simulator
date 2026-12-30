import type { Rig, SystemId, T, V3 } from '../types';

export type FlowColor = 'blue' | 'green' | 'yellow' | 'orange' | 'red' | 'purple';
export const FLOW_HEX: Record<FlowColor, string> = { blue: '#3aa0ff', green: '#35d07f', yellow: '#ffd23a', orange: '#ff8a2b', red: '#ff3b30', purple: '#b06bff' };
export interface Path { c: FlowColor; w: number; p: V3[]; closed?: boolean; label?: T }
export interface Step { t: T; d: T; paths: string[]; hi: string[]; view?: [V3, V3] }
export type Run = 'engine' | 'fan' | 'turbo' | 'wheels' | 'steer' | 'ride' | 'couple' | 'rock';
export interface HowItWorks {
  id: string; name: T; sys: SystemId; rig?: Rig; hood?: boolean; view: [V3, V3]; solid: string[]; internal?: string[]; run?: Run[];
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
  {
    id: 'network', name: ['Data network (multiplexing)', 'Сеть данных (мультиплекс)'], sys: 'electrical', view: [[3.4, 3.4, -5.6], [-1.6, 1.3, 0]],
    solid: ['ssam', 'vpdm', 'mcm', 'instrument-cluster', 'steering-column', 'headlight', 'rear-light', 'abs-modulator', 'abs-sensor', 'shift-actuator', 'battery', 'radar-sensor', 'front-camera', 'nox-sensor'],
    legend: [{ c: 'blue', t: ['Messages between computers', 'Сообщения между блоками'] }, { c: 'yellow', t: ['Battery power', 'Питание от АКБ'] }, { c: 'green', t: ['Power switched on to a lamp', 'Питание на лампу'] }],
    paths: {
      ask: { c: 'blue', w: 0.013, p: [[-0.93, 1.72, -0.5], [-0.85, 1.6, -0.2], [-0.76, 1.6, 0.3], [-0.69, 1.66, 0.62]] },
      pow1: { c: 'yellow', w: 0.018, p: [[-1.4, 0.72, -0.66], [-1.05, 0.95, -0.5], [-0.62, 1.2, -0.62], [-0.5, 1.42, -0.76]] }, pow2: { c: 'yellow', w: 0.018, p: [[-0.5, 1.46, -0.7], [-0.6, 1.5, -0.2], [-0.62, 1.52, 0.3], [-0.67, 1.6, 0.66]] },
      lampF: { c: 'green', w: 0.013, p: [[-0.64, 1.6, 0.76], [-0.3, 1.35, 0.82], [0.3, 1.2, 0.86], [0.78, 1.12, 0.88]] }, lampFL: { c: 'green', w: 0.013, p: [[0.3, 1.2, 0.86], [0.72, 0.98, 0.45], [0.72, 0.98, -0.45], [0.8, 1.1, -0.86]] }, lampR: { c: 'green', w: 0.013, p: [[-0.66, 1.58, 0.72], [-0.95, 1.05, 0.42], [-2.6, 0.95, 0.4], [-5.6, 0.92, 0.36], [-7.3, 0.82, 0.3]] },
      sens: { c: 'blue', w: 0.011, p: [[0.38, 1.56, -0.06], [0.2, 1.5, -0.24], [-0.05, 1.32, -0.33], [-0.24, 1.2, -0.33]] },
      bus1: { c: 'blue', w: 0.013, p: [[-0.24, 1.2, -0.33], [-0.52, 1.38, -0.45], [-0.76, 1.62, -0.5], [-0.89, 1.88, -0.5]] }, bus2: { c: 'blue', w: 0.013, p: [[-1.34, 1.16, -0.16], [-1.0, 1.25, -0.25], [-0.8, 1.5, -0.42], [-0.89, 1.86, -0.48]] },
      bus3: { c: 'blue', w: 0.013, p: [[-5.84, 0.92, -0.13], [-3.6, 0.97, -0.3], [-1.6, 0.98, -0.32], [-0.95, 1.2, -0.36], [-0.8, 1.55, -0.44], [-0.88, 1.86, -0.5]] }, bus4: { c: 'blue', w: 0.013, p: [[1.26, 0.63, 0], [0.7, 0.72, -0.3], [-0.1, 0.85, -0.4], [-0.62, 1.25, -0.5], [-0.86, 1.84, -0.52]] }, bus5: { c: 'blue', w: 0.011, p: [[-1.06, 2.68, -0.08], [-0.93, 2.35, -0.1], [-0.84, 2.05, -0.25], [-0.88, 1.96, -0.45]] },
      bus6: { c: 'blue', w: 0.013, p: [[-1.66, 0.74, 0.95], [-1.3, 0.95, 0.5], [-0.9, 1.25, 0.1], [-0.8, 1.6, -0.3], [-0.88, 1.86, -0.47]] },
    },
    steps: [
      { t: ['A switch only asks', 'Кнопка только просит'], d: ['The driver turns on the headlights. The switch does not feed the lamp. It sends a short message: “lights on, please”.', 'Водитель включает фары. Кнопка не питает лампу. Она отправляет короткое сообщение: «включи свет».'], paths: ['ask'], hi: ['steering-column'], view: [[-2.3, 2.5, 0.9], [-0.8, 1.7, 0]] },
      { t: ['A module does the work', 'Блок выполняет'], d: ['Battery power goes to the fuse box (VPDM) and to the cab module (sSAM). The sSAM reads the message and switches the lamp on. There are fuses here, but also electronics that can shut off a shorted lamp.', 'Питание от АКБ идёт в блок предохранителей (VPDM) и в кабинный модуль (sSAM). sSAM читает сообщение и включает лампу. Здесь есть предохранители и электроника, которая сама отключит замкнувшую лампу.'], paths: ['pow1', 'pow2', 'lampF', 'lampFL', 'lampR'], hi: ['vpdm', 'ssam', 'headlight', 'rear-light'] },
      { t: ['Sensors report to their computer', 'Датчики докладывают блоку'], d: ['Engine sensors talk to the engine computer (MCM). The gearbox, the ABS and the exhaust system each have a computer of their own.', 'Датчики двигателя говорят с блоком двигателя (MCM). У коробки, ABS и выхлопа свои блоки.'], paths: ['sens'], hi: ['mcm'], view: [[1.7, 2.3, -2.4], [-0.1, 1.3, -0.1]] },
      { t: ['All computers share the same wires', 'Все блоки на одних проводах'], d: ['Many messages travel over one pair of wires, called a CAN bus. This saves hundreds of wires. It also means one bad ground or one rubbed wire can light up several lamps that seem to have nothing in common.', 'Много сообщений идёт по одной паре проводов, это шина CAN. Она заменяет сотни проводов. Но одна плохая масса или перетёртый провод могут зажечь сразу несколько ламп, вроде бы не связанных между собой.'], paths: ['bus1', 'bus2', 'bus3', 'bus4', 'bus5', 'bus6'], hi: ['shift-actuator', 'abs-modulator', 'radar-sensor', 'front-camera', 'nox-sensor'] },
      { t: ['The dash names the computer', 'Панель называет блок'], d: ['A fault shows as the name of the computer and a number, for example “ABS” or “MCM”. Ask for a photo of that screen before you call the shop. It tells them where to start.', 'Ошибка показывается как имя блока и число, например “ABS” или “MCM”. Просите фото этого экрана до звонка в сервис. Оно подскажет, откуда начать.'], paths: ['bus1', 'bus2', 'bus3', 'bus6'], hi: ['instrument-cluster'], view: [[-2.1, 2.35, -0.45], [-0.89, 1.92, -0.48]] },
    ],
  },
  {
    id: 'steering', name: ['Steering', 'Рулевое управление'], sys: 'steering', view: [[3.1, 2.7, -3.7], [-0.1, 0.95, -0.15]], run: ['steer'],
    solid: ['steering-wheel', 'steering-shaft', 'steering-gearbox', 'pitman-arm', 'drag-link', 'steering-knuckle', 'tie-rod', 'steer-axle', 'steer-tire', 'tire-tread', 'wheel-rim', 'ps-pump', 'ps-reservoir', 'ps-hose'],
    legend: [{ c: 'orange', t: ['Oil under pressure', 'Масло под давлением'] }, { c: 'blue', t: ['Oil going back', 'Масло возвращается'] }],
    paths: {
      feed: { c: 'blue', w: 0.013, p: [[0.11, 1.18, -0.55], [-0.2, 1.05, -0.52], [-0.55, 1.03, -0.45], [-0.75, 1.06, -0.41]] }, press: { c: 'orange', w: 0.014, p: [[-0.75, 1.1, -0.42], [-0.4, 1.17, -0.5], [0.1, 1.08, -0.6], [0.45, 1.02, -0.56], [0.6, 0.98, -0.53]] }, back: { c: 'blue', w: 0.013, p: [[0.62, 1.0, -0.5], [0.42, 1.18, -0.54], [0.22, 1.28, -0.56], [0.11, 1.32, -0.55]] },
    },
    steps: [
      { t: ['Wheel and shaft', 'Руль и вал'], d: ['The steering wheel turns a jointed shaft that runs down past the engine.', 'Руль крутит вал с шарнирами, он идёт вниз мимо двигателя.'], paths: [], hi: ['steering-wheel', 'steering-shaft'] },
      { t: ['Oil does the heavy work', 'Тяжёлую работу делает масло'], d: ['The engine drives the pump. Oil under pressure helps the gearbox turn the wheels. If the engine stops, the help is gone and the wheel gets very heavy.', 'Насос крутит двигатель. Масло под давлением помогает редуктору поворачивать колёса. Двигатель заглох: помощи нет, руль очень тяжёлый.'], paths: ['feed', 'press', 'back'], hi: ['steering-gearbox', 'ps-pump', 'ps-reservoir'], view: [[2.0, 2.0, -2.9], [0, 1.05, -0.4]] },
      { t: ['Arm and drag link', 'Сошка и продольная тяга'], d: ['The arm on the gearbox swings and pushes a rod to the driver-side wheel.', 'Сошка на редукторе качается и толкает тягу к колесу со стороны водителя.'], paths: ['press'], hi: ['pitman-arm', 'drag-link'], view: [[1.6, 1.2, -2.8], [0.3, 0.72, -0.6]] },
      { t: ['The tie rod joins both wheels', 'Поперечная тяга соединяет колёса'], d: ['It turns the other wheel by the same amount. Its length sets the toe. A wrong toe scrubs the steer tires.', 'Она поворачивает второе колесо на столько же. Её длина задаёт схождение. Неверное схождение стирает передние шины.'], paths: [], hi: ['tie-rod', 'steering-knuckle'], view: [[-2.0, 0.9, -1.7], [-0.1, 0.45, 0]] },
      { t: ['What the driver feels', 'Что чувствует водитель'], d: ['Free play, wandering or a pull to one side point to worn joints, tires or alignment. Loose steering is a reason to park the truck, not to finish the trip.', 'Люфт, рыскание или увод в сторону указывают на шарниры, шины или углы. Болтающийся руль это повод встать, а не доехать рейс.'], paths: [], hi: ['pitman-arm', 'drag-link', 'tie-rod'] },
    ],
  },
  {
    id: 'suspension', name: ['Rear air suspension', 'Задняя пневмоподвеска'], sys: 'suspension', view: [[-2.9, 2.5, -4.9], [-5.9, 0.65, 0]], run: ['ride'],
    solid: ['air-spring', 'trailing-arm', 'shock-absorber', 'height-control-valve', 'axle-housing', 'torque-rod'],
    legend: [{ c: 'blue', t: ['Air from the tank', 'Воздух из ресивера'] }, { c: 'green', t: ['Air to the bags', 'Воздух в баллоны'] }],
    paths: {
      sup: { c: 'blue', w: 0.013, p: [[-4.4, 0.92, -0.42], [-5.2, 0.94, -0.36], [-5.8, 0.94, -0.33], [-6.05, 0.84, -0.31]] },
      b1: { c: 'green', w: 0.013, p: [[-6.08, 0.77, -0.32], [-5.95, 0.78, -0.37], [-5.75, 0.78, -0.42], [-5.71, 0.7, -0.43]] }, b2: { c: 'green', w: 0.013, p: [[-6.08, 0.77, -0.32], [-6.5, 0.8, -0.38], [-6.95, 0.78, -0.42], [-7.03, 0.7, -0.43]] },
      b3: { c: 'green', w: 0.013, p: [[-6.08, 0.77, -0.3], [-6.05, 0.86, 0], [-5.9, 0.8, 0.36], [-5.71, 0.7, 0.43]] }, b4: { c: 'green', w: 0.013, p: [[-6.05, 0.86, 0], [-6.5, 0.84, 0.3], [-6.95, 0.79, 0.41], [-7.03, 0.7, 0.43]] },
    },
    steps: [
      { t: ['Bags carry the weight', 'Баллоны держат вес'], d: ['Four rubber air bags hold up the back of the truck. The air for them comes from the same system as the brakes.', 'Четыре резиновых баллона держат зад грузовика. Воздух для них из той же системы, что и для тормозов.'], paths: ['sup', 'b1', 'b2', 'b3', 'b4'], hi: ['air-spring'] },
      { t: ['A bump', 'Кочка'], d: ['The axle moves up, the arm swings and the bag squeezes. The frame stays almost level.', 'Ось идёт вверх, рычаг качается, баллон сжимается. Рама остаётся почти ровной.'], paths: [], hi: ['trailing-arm', 'air-spring'], view: [[-3.9, 1.35, -3.1], [-5.9, 0.6, -0.4]] },
      { t: ['The shocks calm it', 'Амортизаторы гасят'], d: ['Without shocks the truck keeps bouncing and the tires wear in patches.', 'Без амортизаторов грузовик качается дальше, шины стираются пятнами.'], paths: [], hi: ['shock-absorber'], view: [[-3.9, 1.35, -3.1], [-5.9, 0.6, -0.4]] },
      { t: ['The valve keeps the height', 'Клапан держит высоту'], d: ['A small rod follows the axle. Loaded: the valve adds air. Empty: it lets air out. If the rod breaks, the bags stay flat or fill too much.', 'Маленькая тяга следит за осью. Гружёный: клапан добавляет воздух. Пустой: спускает. Если тяга сломана, баллоны пустые или перекачаны.'], paths: ['sup', 'b1', 'b2', 'b3', 'b4'], hi: ['height-control-valve'], view: [[-4.7, 1.9, -2.4], [-6.1, 0.8, -0.3]] },
      { t: ['Rods keep the axles straight', 'Тяги держат оси ровно'], d: ['Torque rods stop the axles from twisting. In front most Cascadias have leaf springs. Air in front is an option.', 'Реактивные тяги не дают осям скручиваться. Спереди у большинства Cascadia рессоры. Пневматика спереди это опция.'], paths: [], hi: ['torque-rod'], view: [[-4.0, 2.6, -2.2], [-5.9, 0.8, 0]] },
    ],
  },
  {
    id: 'coupling', name: ['Coupling to a trailer', 'Сцепка с прицепом'], sys: 'coupling', view: [[-4.35, 2.45, -2.1], [-5.85, 1.12, 0]], run: ['couple'],
    solid: ['fifth-wheel', 'locking-jaw', 'release-handle', 'fifth-wheel-bracket', 'fifth-wheel-slide', 'glad-hand', 'emergency-line', 'service-line', 'electrical-pigtail'], internal: ['kingpin'],
    legend: [{ c: 'orange', t: ['Trailer pin moves in', 'Шкворень входит'] }, { c: 'red', t: ['Supply air', 'Запас воздуха'] }, { c: 'blue', t: ['Brake signal', 'Сигнал тормоза'] }],
    paths: {
      pin: { c: 'orange', w: 0.018, p: [[-7.1, 1.24, 0], [-6.7, 1.24, 0], [-6.2, 1.24, 0], [-5.88, 1.24, 0]] }, red: { c: 'red', w: 0.012, p: [[-3.78, 1.4, -0.22], [-3.87, 1.3, -0.2], [-3.93, 1.18, -0.19], [-3.99, 1.3, -0.2], [-4.0, 1.55, -0.22], [-3.97, 1.68, -0.22]] }, blue: { c: 'blue', w: 0.012, p: [[-3.78, 1.4, 0.02], [-3.87, 1.3, 0.04], [-3.93, 1.18, 0.05], [-3.99, 1.3, 0.04], [-4.0, 1.55, 0.02], [-3.97, 1.68, 0.02]] },
    },
    steps: [
      { t: ['Back up slowly', 'Медленно назад'], d: ['Trailer wheels chocked, jaws open, plate tilted down. The truck backs straight under the trailer. A standard fifth wheel has to touch the trailer and lift it a little.', 'Колёса прицепа с башмаками, захваты открыты, плита наклонена вниз. Тягач едет ровно под прицеп. Обычное седло должно коснуться прицепа и чуть приподнять его.'], paths: ['pin'], hi: ['fifth-wheel'] },
      { t: ['The jaws close', 'Захваты закрываются'], d: ['The pin pushes into the jaws and they close around it. The handle goes back in by itself.', 'Шкворень входит в захваты, они закрываются вокруг него. Ручка сама уходит на место.'], paths: [], hi: ['locking-jaw', 'release-handle'], view: [[-4.9, 1.75, -1.25], [-5.8, 1.13, -0.1]] },
      { t: ['Get out and look', 'Выйти и посмотреть'], d: ['No gap between the trailer and the plate. Jaws closed behind the pin. Handle in. Freightliner’s manual says a bad lock can pass a pull test and the sound proves nothing, so the look is a must.', 'Нет щели между прицепом и плитой. Захваты закрыты за шкворнем. Ручка на месте. В руководстве Freightliner сказано: плохой замок может пройти проверку рывком, а звук ничего не доказывает. Смотреть обязательно.'], paths: [], hi: ['locking-jaw', 'release-handle', 'kingpin'], view: [[-6.9, 1.02, -0.75], [-5.8, 1.14, 0]] },
      { t: ['Tug test', 'Проверка рывком'], d: ['Trailer still chocked. The driver releases the truck brakes and pulls forward gently. Nothing may move.', 'Прицеп на башмаках. Водитель отпускает тормоза тягача и осторожно тянет вперёд. Ничего не должно сдвинуться.'], paths: [], hi: ['kingpin', 'locking-jaw'], view: [[-4.9, 1.75, -1.25], [-5.8, 1.13, -0.1]] },
      { t: ['Air, plug, legs up', 'Воздух, вилка, опоры вверх'], d: ['Red to red, blue to blue, the electric cord in, no hissing. Then the landing gear goes all the way up and the chocks come out.', 'Красный к красному, синий к синему, кабель вставлен, ничего не шипит. Потом опоры полностью вверх и убрать башмаки.'], paths: ['red', 'blue'], hi: ['glad-hand', 'electrical-pigtail'], view: [[-6.0, 2.6, -2.2], [-4.0, 1.5, 0]] },
    ],
  },
  {
    id: 'trailer-brakes', rig: 'trailer', name: ['Trailer air brakes', 'Тормоза прицепа'], sys: 'trailer', view: [[3.6, 5.0, -5.6], [-5.4, 0.9, 0]],
    solid: ['trailer-nose', 'trailer-air-line', 'trailer-tank', 'trailer-abs', 'trailer-abs-light', 'trailer-chamber', 'trailer-slack', 'trailer-cam', 'trailer-axle'], internal: ['trailer-shoe'],
    legend: [{ c: 'red', t: ['Supply air (red hose)', 'Запас воздуха (красный шланг)'] }, { c: 'blue', t: ['Brake signal (blue hose)', 'Сигнал тормоза (синий шланг)'] }, { c: 'yellow', t: ['Air holding the springs off', 'Воздух держит пружины'] }, { c: 'green', t: ['Air pushing the brakes on', 'Воздух включает тормоза'] }],
    paths: {
      sup: { c: 'red', w: 0.02, p: [[5.1, 1.71, -0.26], [4.95, 1.12, -0.26], [2.85, 1.055, -0.1], [-3, 1.055, -0.1], [-5.0, 1.04, -0.1], [-5.4, 0.93, -0.1]] }, sup2: { c: 'red', w: 0.018, p: [[-5.5, 0.9, -0.1], [-6.2, 0.92, -0.08], [-7.15, 0.905, -0.06], [-7.38, 0.85, -0.045]] },
      sig: { c: 'blue', w: 0.018, p: [[5.1, 1.71, 0.26], [4.95, 1.12, 0.26], [2.85, 1.055, 0.1], [-3, 1.055, 0.1], [-5.38, 0.97, 0.1], [-7.15, 0.905, 0.06], [-7.38, 0.85, 0.045]] },
      h1: { c: 'yellow', w: 0.013, p: [[-7.5, 0.86, -0.03], [-6.6, 0.9, -0.2], [-6.65, 0.82, -0.3], [-6.7, 0.72, -0.33]] }, h2: { c: 'yellow', w: 0.013, p: [[-7.5, 0.86, -0.03], [-7.75, 0.9, -0.2], [-7.88, 0.82, -0.3], [-7.94, 0.72, -0.33]] }, h3: { c: 'yellow', w: 0.013, p: [[-7.5, 0.86, 0.03], [-6.6, 0.9, 0.2], [-6.65, 0.82, 0.3], [-6.7, 0.72, 0.33]] }, h4: { c: 'yellow', w: 0.013, p: [[-7.5, 0.86, 0.03], [-7.75, 0.9, 0.2], [-7.88, 0.82, 0.3], [-7.94, 0.72, 0.33]] },
      g1: { c: 'green', w: 0.014, p: [[-7.5, 0.83, -0.045], [-6.6, 0.86, -0.16], [-6.8, 0.8, -0.26], [-6.82, 0.73, -0.33]] }, g2: { c: 'green', w: 0.014, p: [[-7.5, 0.83, -0.045], [-7.8, 0.86, -0.16], [-8.04, 0.8, -0.26], [-8.06, 0.73, -0.33]] }, g3: { c: 'green', w: 0.014, p: [[-7.5, 0.83, 0.045], [-6.6, 0.86, 0.16], [-6.8, 0.8, 0.26], [-6.82, 0.73, 0.33]] }, g4: { c: 'green', w: 0.014, p: [[-7.5, 0.83, 0.045], [-7.8, 0.86, 0.16], [-8.04, 0.8, 0.26], [-8.06, 0.73, 0.33]] },
    },
    steps: [
      { t: ['Red hose: the supply', 'Красный шланг: запас'], d: ['The driver pushes the red knob in. Air flows through the red hose and fills the trailer tank.', 'Водитель нажимает красную ручку. Воздух идёт по красному шлангу и наполняет ресивер прицепа.'], paths: ['sup', 'sup2'], hi: ['trailer-nose', 'trailer-tank'] },
      { t: ['Air releases the parked trailer', 'Воздух отпускает прицеп'], d: ['The same air squeezes the strong springs in the brake chambers. Now the wheels can roll.', 'Тот же воздух сжимает мощные пружины в камерах. Теперь колёса могут катиться.'], paths: ['sup2', 'h1', 'h2', 'h3', 'h4'], hi: ['trailer-chamber'], view: [[-4.2, 2.5, -3.6], [-7.3, 0.75, 0]] },
      { t: ['Blue hose: the brake signal', 'Синий шланг: сигнал'], d: ['The driver presses the pedal. A small amount of air in the blue hose tells the valve on the trailer how hard to brake.', 'Водитель жмёт педаль. Немного воздуха в синем шланге говорит клапану прицепа, как сильно тормозить.'], paths: ['sig'], hi: ['trailer-nose', 'trailer-abs'] },
      { t: ['The valve does the braking', 'Клапан тормозит'], d: ['It takes air from the trailer tank and sends it to all four chambers. The rods turn the S-cams and the shoes press on the drums. The ABS box can let air out if a wheel locks.', 'Он берёт воздух из ресивера прицепа и подаёт во все четыре камеры. Штоки крутят S-cam, колодки прижимаются. Блок ABS спускает воздух, если колесо блокируется.'], paths: ['g1', 'g2', 'g3', 'g4'], hi: ['trailer-abs', 'trailer-chamber', 'trailer-slack', 'trailer-cam'], view: [[-4.2, 2.5, -3.6], [-7.3, 0.75, 0]] },
      { t: ['Red hose lost: the trailer stops', 'Нет красного: прицеп встал'], d: ['If the red hose breaks or comes off, the springs lock the trailer wheels. A trailer that “will not move” often just has no supply air.', 'Красный шланг лопнул или слетел: пружины блокируют колёса прицепа. Прицеп, который «не едет», часто просто без воздуха.'], paths: [], view: [[-4.2, 2.5, -3.6], [-7.3, 0.75, 0]], hi: ['trailer-chamber', 'trailer-nose'] },
    ],
  },
  {
    id: 'trailer-tandem', rig: 'trailer', name: ['Trailer tandem and axle alignment', 'Тандем прицепа и выставление осей'], sys: 'trailer', view: [[-3.9, 2.6, -4.9], [-7.4, 0.72, 0]], run: ['rock'],
    solid: ['trailer-axle', 'trailer-spring', 'spring-hanger', 'equalizer', 'radius-rod', 'trailer-u-bolt', 'slider', 'slider-pin'], internal: ['trailer-bushing'],
    legend: [{ c: 'orange', t: ['Weight of the load', 'Вес груза'] }, { c: 'green', t: ['Rods holding the axle straight', 'Тяги держат ось ровно'] }],
    paths: {
      w1: { c: 'orange', w: 0.02, p: [[-6.2, 1.25, -0.485], [-6.2, 1.0, -0.485], [-6.2, 0.75, -0.485]] }, w2: { c: 'orange', w: 0.02, p: [[-7.44, 1.25, -0.485], [-7.44, 1.0, -0.485], [-7.44, 0.76, -0.485]] }, w3: { c: 'orange', w: 0.02, p: [[-8.68, 1.25, -0.485], [-8.68, 1.0, -0.485], [-8.68, 0.75, -0.485]] },
      w4: { c: 'orange', w: 0.02, p: [[-6.2, 1.25, 0.485], [-6.2, 1.0, 0.485], [-6.2, 0.75, 0.485]] }, w5: { c: 'orange', w: 0.02, p: [[-7.44, 1.25, 0.485], [-7.44, 1.0, 0.485], [-7.44, 0.76, 0.485]] }, w6: { c: 'orange', w: 0.02, p: [[-8.68, 1.25, 0.485], [-8.68, 1.0, 0.485], [-8.68, 0.75, 0.485]] },
      r1: { c: 'green', w: 0.016, p: [[-6.2, 0.555, -0.485], [-6.45, 0.515, -0.485], [-6.71, 0.47, -0.485]] }, r2: { c: 'green', w: 0.016, p: [[-7.44, 0.545, -0.485], [-7.7, 0.51, -0.485], [-7.95, 0.47, -0.485]] }, r3: { c: 'green', w: 0.016, p: [[-6.2, 0.555, 0.485], [-6.45, 0.515, 0.485], [-6.71, 0.47, 0.485]] }, r4: { c: 'green', w: 0.016, p: [[-7.44, 0.545, 0.485], [-7.7, 0.51, 0.485], [-7.95, 0.47, 0.485]] },
    },
    steps: [
      { t: ['Three hangers carry the load', 'Три кронштейна несут груз'], d: ['The weight goes from the slider into the hangers, through the leaf springs and onto the two axles.', 'Вес идёт от слайдера в кронштейны, через рессоры и на две оси.'], paths: ['w1', 'w2', 'w3', 'w4', 'w5', 'w6'], hi: ['spring-hanger', 'trailer-spring'] },
      { t: ['The equalizer shares it', 'Балансир делит нагрузку'], d: ['One axle goes up over a bump, the equalizer tips and gives part of the load to the other axle. If it sticks, one axle works for two.', 'Одна ось поднялась на кочке, балансир наклоняется и отдаёт часть нагрузки второй. Если он заклинил, одна ось работает за две.'], paths: [], hi: ['equalizer'], view: [[-6.2, 1.25, -2.3], [-7.44, 0.68, -0.4]] },
      { t: ['Radius rods hold it straight', 'Тяги держат ровно'], d: ['Each axle must stand exactly across the trailer. Great Dane allows only 1/8 inch difference from the kingpin to each end of the front axle, and 1/16 inch between the two axles.', 'Каждая ось должна стоять ровно поперёк прицепа. Great Dane допускает только 1/8 дюйма разницы от шкворня до концов передней оси и 1/16 дюйма между осями.'], paths: ['r1', 'r2', 'r3', 'r4'], hi: ['radius-rod'], view: [[-4.6, 0.95, -3.0], [-7.1, 0.55, -0.4]] },
      { t: ['Out of line: tires scrub', 'Не ровно: шины стираются'], d: ['Worn bushings or loose U-bolts let the axle point sideways. The tires are dragged and one edge wears fast. New tires alone will not fix it.', 'Изношенные втулки или слабые стремянки: ось смотрит вбок. Шины волочатся, один край быстро стирается. Одни новые шины не помогут.'], paths: [], hi: ['trailer-bushing', 'trailer-u-bolt', 'trailer-axle'], view: [[-5.0, 1.2, -2.9], [-7.0, 0.6, -0.4]] },
      { t: ['The pins lock the slider', 'Пальцы запирают слайдер'], d: ['The whole tandem slides to share the weight. Before driving, all four pins must be all the way through the rails.', 'Весь тандем двигается, чтобы разделить вес. Перед поездкой все четыре пальца должны пройти рельсы насквозь.'], paths: [], hi: ['slider', 'slider-pin'], view: [[-4.4, 2.0, -3.4], [-7.2, 0.95, -0.3]] },
    ],
  },
];
