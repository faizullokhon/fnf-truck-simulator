import type { T } from '../types';

export interface Tour { id: string; name: T; about: T; stops: { part: string; inst?: string; say: T }[] }
/** Short routes with few stops, an overview first, one idea per stop. */
export const TOURS: Tour[] = [
  {
    id: 'first', name: ['10 parts to know first', '10 деталей для начала'], about: ['The words you will hear in the first week.', 'Слова, которые вы услышите в первую неделю.'],
    stops: [
      { part: 'hood', say: ['It tilts forward. Drivers open it for almost every engine question.', 'Откидывается вперёд. Водитель открывает его почти при каждом вопросе о двигателе.'] }, { part: 'turbocharger', say: ['“Turbo”. When it or its pipes fail, the truck has no power.', '«Турбо». Если отказала она или её трубы, у грузовика нет тяги.'] },
      { part: 'radiator', say: ['Cools the engine. A leak here means overheating.', 'Охлаждает двигатель. Течь здесь ведёт к перегреву.'] }, { part: 'alternator', say: ['Charges the batteries. Battery light on? Think of it and its belt.', 'Заряжает АКБ. Горит лампа АКБ? Думаем о нём и его ремне.'] },
      { part: 'battery', say: ['Several batteries under the driver-side step. No click, no start.', 'Несколько АКБ под ступенькой водителя. Нет щелчка, нет запуска.'] }, { part: 'fuel-tank', say: ['One on each side. Diesel only.', 'По одному с каждой стороны. Только дизель.'] },
      { part: 'def-tank', say: ['Blue cap. DEF is not fuel. Mixing them up costs thousands.', 'Синяя крышка. DEF не топливо. Перепутать их стоит тысячи.'] }, { part: 'air-tank', inst: 'primary', say: ['Brakes work with air. No air, no moving.', 'Тормоза работают на воздухе. Нет воздуха, нет движения.'] },
      { part: 'fifth-wheel', say: ['The plate that holds the trailer.', 'Плита, которая держит прицеп.'] }, { part: 'drive-tire', say: ['Eight of them, in pairs. The most common reason for a road call.', 'Их восемь, парами. Самая частая причина вызова на дорогу.'] },
    ],
  },
  {
    id: 'walk', name: ['Walk around the truck', 'Обход вокруг грузовика'], about: ['What a driver looks at before every trip, from the front to the back.', 'Что водитель смотрит перед рейсом, спереди назад.'],
    stops: [
      { part: 'headlight', say: ['All lamps must work. Ask for a photo with the lights on.', 'Все огни должны работать. Просите фото с включённым светом.'] }, { part: 'steer-tire', inst: 'L', say: ['Steer tire: at least 4/32 inch of tread, no cuts, no bulges.', 'Передняя шина: протектор от 4/32 дюйма, без порезов и шишек.'] },
      { part: 'mirror', inst: 'L', say: ['Clean and tight. A broken mirror stops the truck.', 'Чистые и закреплены. С разбитым зеркалом не едут.'] }, { part: 'fuel-tank', inst: 'L', say: ['Cap closed, straps tight, no drips under it.', 'Крышка закрыта, хомуты затянуты, снизу сухо.'] },
      { part: 'glad-hand', say: ['Red and blue air connections. Listen for hissing.', 'Красный и синий разъёмы воздуха. Послушать шипение.'] }, { part: 'electrical-pigtail', say: ['Green cable: power and ABS for the trailer.', 'Зелёный кабель: питание и ABS прицепа.'] },
      { part: 'fifth-wheel', say: ['No gap to the trailer, jaws closed around the kingpin.', 'Нет щели до прицепа, захваты закрыты вокруг шкворня.'] }, { part: 'lug-nut', inst: 'L2', say: ['Rust streaks from a nut can mean a loose wheel.', 'Ржавые подтёки от гайки: колесо может быть ослаблено.'] },
      { part: 'mud-flap', inst: 'L', say: ['Missing mudflap: a cheap part, but a real ticket.', 'Нет брызговика: дешёвая деталь, но штраф настоящий.'] }, { part: 'rear-light', say: ['Brake, turn and tail lamps, plus the plate light.', 'Стопы, поворотники, габариты и свет номера.'] },
    ],
  },
  {
    id: 'left', name: ['Engine, driver side', 'Двигатель, сторона водителя'], about: ['The cold side: fuel, oil and air going in.', 'Холодная сторона: топливо, масло и впуск.'],
    stops: [
      { part: 'intake-manifold', say: ['Clean cooled air goes into the engine here.', 'Здесь чистый охлаждённый воздух входит в двигатель.'] }, { part: 'fuel-filter', say: ['Black caps on one block. Clogged filter: weak engine or no start.', 'Чёрные крышки на одном блоке. Забит: слабая тяга или не заводится.'] },
      { part: 'oil-filter', say: ['Changed at every oil service. A shop that forgets to tighten it can kill an engine.', 'Меняют при каждой замене масла. Незатянутый фильтр может убить двигатель.'] }, { part: 'oil-dipstick', say: ['Yellow handle. Ask for a photo when oil is in question.', 'Жёлтая ручка. Просите фото, если вопрос по маслу.'] },
      { part: 'water-pump', say: ['Moves the coolant. Weeping coolant here is an early warning.', 'Гоняет антифриз. Подтёки здесь: ранний сигнал.'] }, { part: 'air-compressor', say: ['Makes the air for the brakes.', 'Качает воздух для тормозов.'] }, { part: 'mcm', say: ['The engine computer. It stores the codes.', 'Компьютер двигателя. В нём хранятся коды.'] },
    ],
  },
  {
    id: 'right', name: ['Engine, passenger side', 'Двигатель, сторона пассажира'], about: ['The hot side: exhaust, turbo and EGR.', 'Горячая сторона: выхлоп, турбина и EGR.'],
    stops: [
      { part: 'exhaust-manifold', say: ['Collects the hot exhaust. A crack here ticks and smells.', 'Собирает горячие газы. Трещина тикает и пахнет.'] }, { part: 'turbocharger', say: ['Exhaust spins it, it pushes air into the engine.', 'Выхлоп крутит её, она гонит воздух в двигатель.'] },
      { part: 'egr-cooler', say: ['Cools exhaust with coolant. Losing coolant with no puddle? It is on the list.', 'Охлаждает газы антифризом. Антифриз уходит, а лужи нет? Он в списке.'] }, { part: 'boost-hose', say: ['Blue boots. One pops off with a bang and the power is gone.', 'Синие муфты. Слетает с хлопком, и тяги нет.'] },
      { part: 'exhaust-pipe', say: ['Leads to the big box with the filters.', 'Ведёт к большому блоку с фильтрами.'] }, { part: 'aftertreatment', say: ['DOC, DPF and SCR in one steel box. Regens happen here.', 'DOC, DPF и SCR в одном стальном блоке. Регенерация идёт здесь.'] },
    ],
  },
  {
    id: 'air', name: ['Follow the air', 'Путь воздуха'], about: ['From the pump to the wheel, in the order the air travels.', 'От компрессора до колеса, по пути воздуха.'],
    stops: [
      { part: 'air-compressor', say: ['The engine drives it. It fills the system to 100–120 psi.', 'Его крутит двигатель. Наполняет систему до 100–120 psi.'] }, { part: 'air-governor', say: ['Tells the compressor when to stop.', 'Говорит компрессору, когда остановиться.'] },
      { part: 'air-dryer', say: ['Takes water out. The loud “pshhh” is this part doing its job.', 'Убирает воду. Громкое «пшшш» это его работа.'] }, { part: 'air-tank', inst: 'primary', say: ['Stores the air for many brake applications.', 'Хранит запас воздуха.'] },
      { part: 'parking-brake', say: ['Yellow knob. Pull it: air leaves and the springs lock the wheels.', 'Жёлтая ручка. Вытянуть: воздух уходит, пружины держат колёса.'] }, { part: 'brake-chamber', inst: 'L2', say: ['Air pushes here when the driver presses the pedal.', 'Воздух давит сюда, когда водитель жмёт педаль.'] },
      { part: 'spring-brake', inst: 'L2', say: ['The strong spring inside holds the parked truck. Never open it.', 'Сильная пружина внутри держит грузовик на стоянке. Не вскрывать.'] }, { part: 'glad-hand', say: ['Air for the trailer. Red is emergency, blue is service.', 'Воздух для прицепа. Красный аварийный, синий рабочий.'] },
    ],
  },
  {
    id: 'trailer', name: ['Walk around the trailer', 'Обход прицепа'], about: ['The parts trailer shops and drivers talk about most.', 'О чём чаще всего говорят водители и сервисы прицепов.'],
    stops: [
      { part: 'trailer-nose', say: ['Air and electricity come in here. Red supply, blue signal, the round plug for lights and ABS.', 'Здесь входят воздух и электричество. Красный запас, синий сигнал, круглая вилка для света и ABS.'] }, { part: 'landing-gear', say: ['The legs. All the way up before driving, always.', 'Ноги прицепа. Перед поездкой всегда полностью вверх.'] },
      { part: 'slider-pin', say: ['Four pins hold the axles in place. The driver must see all four.', 'Четыре пальца держат оси на месте. Водитель должен увидеть все четыре.'] }, { part: 'trailer-tire', inst: 'L1o', say: ['Eight tires. The driver cannot feel a soft one, so they get checked at every stop.', 'Восемь шин. Спущенную водитель не чувствует, поэтому их проверяют на каждой остановке.'] },
      { part: 'trailer-hub', inst: 'L1', say: ['Look at the oil in the little window. Oil on the wheel means a leaking seal.', 'Смотрим масло в окошке. Масло на колесе: течёт сальник.'] }, { part: 'trailer-spring', inst: 'L1', say: ['Leaf springs. A broken leaf lets the axle move.', 'Рессоры. Сломанный лист: ось смещается.'] },
      { part: 'radius-rod', inst: 'L1', say: ['Keeps the axle straight. When it is worn, the tires wear on one edge.', 'Держит ось ровно. Износ: шины стираются с одного края.'] }, { part: 'trailer-chamber', inst: 'L1', say: ['Air holds the spring back. No air, the trailer will not roll.', 'Воздух держит пружину. Нет воздуха: прицеп не катится.'] },
      { part: 'trailer-abs-light', say: ['Yellow ABS lamp, driver side near the rear. It must go out after a moment.', 'Жёлтая лампа ABS, со стороны водителя у зада. Через мгновение должна погаснуть.'] }, { part: 'rear-guard', say: ['ICC bumper. Bent or missing, and the trailer can be put out of service.', 'ICC bumper. Погнут или нет его: прицеп могут поставить OOS.'] },
    ],
  },
];
