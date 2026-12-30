import type { T } from '../types';

export interface Check { id: string; part: string; inst?: string; name: T; look: T; stop?: T }
export interface Zone { id: string; name: T; src: string[]; items: Check[] }
/** The daily pre-trip list of the New Cascadia Driver’s Manual (chapters 24 and 25), shortened, in the order a driver walks. The last two groups add the coupling and the trailer. */
export const PRETRIP: Zone[] = [
  { id: 'engine', name: ['Under the hood', 'Под капотом'], src: ['NC-DM'], items: [
    { id: 'leaks', part: 'oil-pan', name: ['Leaks under the engine', 'Течи под двигателем'], look: ['Look at the ground first: oil, coolant or fuel.', 'Сначала смотрим на землю: масло, антифриз, топливо.'], stop: ['A stream or a growing puddle.', 'Струя или лужа растёт.'] },
    { id: 'intake', part: 'intake-pipe', name: ['Air intake pipes', 'Трубы впуска'], look: ['Tight and whole from the air filter to the engine.', 'Плотно и целые от фильтра до двигателя.'] },
    { id: 'oil', part: 'oil-dipstick', name: ['Engine oil', 'Масло двигателя'], look: ['On level ground, engine off for a while. Between the two marks.', 'На ровном месте, двигатель постоял. Между двумя метками.'], stop: ['Below the lower mark.', 'Ниже нижней метки.'] },
    { id: 'ps', part: 'ps-reservoir', name: ['Power steering fluid', 'Жидкость гидроусилителя'], look: ['Cold engine: between MIN COLD and the next mark.', 'Холодный двигатель: между MIN COLD и следующей меткой.'] },
    { id: 'coolant', part: 'coolant-reservoir', name: ['Coolant', 'Антифриз'], look: ['Cold tank, look through the plastic. Up to COLD MAX.', 'Холодный бачок, смотреть сквозь пластик. До COLD MAX.'], stop: ['Empty tank. Never open a hot cap.', 'Бачок пустой. Горячую крышку не открывать.'] },
    { id: 'wires', part: 'wiring-harness', name: ['Wires', 'Провода'], look: ['Nothing loose, rubbed through or hanging.', 'Ничего не висит, не перетёрто.'] },
  ] },
  { id: 'wheels', name: ['Springs, tires and wheels', 'Рессоры, шины, колёса'], src: ['NC-DM', '49CFR393.75'], items: [
    { id: 'springs', part: 'leaf-spring', inst: 'L', name: ['Springs, arms, shocks', 'Рессоры, рычаги, амортизаторы'], look: ['No cracks, no broken leaf, nothing shifted.', 'Нет трещин, сломанных листов и смещений.'], stop: ['A broken leaf.', 'Сломан лист.'] },
    { id: 'bags', part: 'air-spring', inst: 'L2', name: ['Air bags', 'Пневмобаллоны'], look: ['All full, none rubbing.', 'Все полные, ничего не трёт.'] },
    { id: 'slacks', part: 'slack-adjuster', inst: 'L2', name: ['Slack adjusters', 'Рычаги тормозов'], look: ['Pins and clips in place, the rod in line with the arm.', 'Пальцы и шплинты на месте, шток на одной линии с рычагом.'] },
    { id: 'tires', part: 'steer-tire', inst: 'L', name: ['Tires', 'Шины'], look: ['Steer tires at least 4/32 inch, all others 2/32. No bulges, cuts or cords. Nothing stuck between the duals.', 'Передние минимум 4/32 дюйма, остальные 2/32. Нет шишек, порезов, корда. Ничего не застряло между спарками.'], stop: ['Cords, a bulge, a flat tire or too little tread.', 'Корд, шишка, спущена или мало протектора.'] },
    { id: 'air', part: 'valve-stem', inst: 'steerL', name: ['Tire pressure', 'Давление в шинах'], look: ['With a gauge, on cold tires. A tire that loses 4 psi or more in a week goes to a tire shop.', 'Манометром, на холодных шинах. Если уходит 4 psi и больше за неделю, в шиномонтаж.'] },
    { id: 'nuts', part: 'lug-nut', inst: 'steerL', name: ['Wheels and nuts', 'Диски и гайки'], look: ['No cracks. Rust streaks at a nut mean it may be loose. Torque is 450 to 500 lb-ft.', 'Нет трещин. Потёк ржавчины у гайки: возможно, слабая. Момент 450–500 lb-ft.'], stop: ['A missing or loose nut, or a cracked wheel.', 'Гайки нет или слабая, трещина в диске.'] },
    { id: 'hubs', part: 'wheel-hub', inst: 'steerL', name: ['Hubs and seals', 'Ступицы и сальники'], look: ['Oil visible in the hub window. No oil on the wheel, tire or brakes.', 'Масло видно в окошке ступицы. Нет масла на диске, шине и тормозах.'], stop: ['Oil on the wheel or brakes: the manual takes the truck out of service.', 'Масло на колесе или тормозах: по руководству грузовик не едет.'] },
    { id: 'flaps', part: 'mud-flap', inst: 'L', name: ['Mud flaps', 'Брызговики'], look: ['Both there, not torn, 10 inches or less from the ground.', 'Оба на месте, не порваны, не выше 10 дюймов от земли.'] },
  ] },
  { id: 'side', name: ['Along the side', 'Вдоль борта'], src: ['NC-DM'], items: [
    { id: 'tanks', part: 'air-tank', inst: 'primary', name: ['Air tanks', 'Ресиверы'], look: ['Drain them if there is no automatic valve. Oily or milky water means trouble with the compressor.', 'Слить воду, если нет автоклапана. Масляная или мутная вода: проблема с компрессором.'] },
    { id: 'fuel', part: 'fuel-tank', inst: 'L', name: ['Fuel tanks', 'Топливные баки'], look: ['Straps tight, caps on, no leaks.', 'Хомуты затянуты, крышки на месте, нет течи.'], stop: ['A fuel leak.', 'Течёт топливо.'] },
    { id: 'frame', part: 'frame-rail', inst: 'L', name: ['Frame', 'Рама'], look: ['No missing bolts, shiny spots or rust streaks.', 'Все болты на месте, нет блестящих мест и потёков ржавчины.'] },
    { id: 'exhaust', part: 'aftertreatment', name: ['Exhaust', 'Выхлоп'], look: ['No black soot trails, nothing burned nearby.', 'Нет чёрных следов сажи, рядом ничего не оплавлено.'] },
  ] },
  { id: 'cab', name: ['In the cab', 'В кабине'], src: ['NC-DM'], items: [
    { id: 'warn', part: 'warning-lights', name: ['Low-air warning', 'Сигнал низкого давления'], look: ['Pump the brakes until the air is under 70 psi, key on, parking brake released with the wheels chocked. The lamp lights and the buzzer sounds.', 'Качать педаль, пока давление не ниже 70 psi, зажигание включено, стояночный отпущен, колёса на башмаках. Лампа горит, зуммер пищит.'], stop: ['No warning.', 'Сигнала нет.'] },
    { id: 'governor', part: 'air-pressure-gauge', name: ['Air pressure', 'Давление воздуха'], look: ['The compressor stops near 120 psi (130 with a dryer reservoir) and starts again near 100.', 'Компрессор останавливается около 120 psi (130 с ресивером-осушителем) и включается около 100.'] },
    { id: 'leak', part: 'pedals', name: ['Air leak test', 'Проверка на утечку'], look: ['Engine off, brakes released, one minute. A truck alone may lose 2 psi, with one trailer 3. With the pedal down: 3 and 4.', 'Двигатель выключен, тормоза отпущены, одна минута. Один тягач теряет не больше 2 psi, с прицепом 3. С нажатой педалью: 3 и 4.'], stop: ['More than that.', 'Больше этого.'] },
    { id: 'reserve', part: 'air-tank', inst: 'secondary', name: ['Air reserve', 'Запас воздуха'], look: ['Engine off, one full press on the pedal. Not more than 25 psi gone.', 'Двигатель выключен, одно полное нажатие. Уходит не больше 25 psi.'], stop: ['More than 25 psi.', 'Больше 25 psi.'] },
    { id: 'glass', part: 'windshield', name: ['Windshield, mirrors, wipers, horn', 'Стекло, зеркала, дворники, сигнал'], look: ['Clean, no cracks, all of it works.', 'Чисто, без трещин, всё работает.'] },
    { id: 'lights', part: 'headlight', inst: 'L', name: ['Lights', 'Свет'], look: ['The LIGHT TEST switch or the key fob runs through all lamps while the driver walks around.', 'Кнопка LIGHT TEST или брелок по очереди включает все лампы, пока водитель обходит грузовик.'], stop: ['A required lamp is out.', 'Не горит обязательная лампа.'] },
    { id: 'belt', part: 'seat', name: ['Seat belt', 'Ремень безопасности'], look: ['Not cut or frayed, locks and releases.', 'Не порезан, не растрёпан, защёлкивается и отпускает.'] },
    { id: 'brake', part: 'steering-wheel', name: ['Brakes and steering', 'Тормоза и руль'], look: ['Roll slowly and brake: straight and even. No extra play in the wheel.', 'Медленно тронуться и затормозить: ровно, без увода. Нет лишнего люфта руля.'], stop: ['Pulls hard to one side or feels loose.', 'Сильно уводит или болтается.'] },
  ] },
  { id: 'couple', name: ['Where the trailer joins', 'Место сцепки'], src: ['NC-DM', 'GD-OM'], items: [
    { id: 'jaws', part: 'fifth-wheel', name: ['Fifth wheel', 'Седло'], look: ['With a flashlight: no gap, jaws closed behind the pin, handle in.', 'С фонариком: нет щели, захваты закрыты за шкворнем, ручка на месте.'], stop: ['Any gap, or the lock cannot be seen closed.', 'Есть щель или не видно, что замок закрыт.'] },
    { id: 'hoses', part: 'glad-hand', inst: 'red', name: ['Air hoses and cord', 'Шланги и кабель'], look: ['Red to red, blue to blue, no hissing, nothing rubs on the deck.', 'Красный к красному, синий к синему, не шипит, не трёт о площадку.'] },
  ] },
  { id: 'trailer', name: ['Trailer', 'Прицеп'], src: ['GD-OM', '49CFR393.207', '49CFR393.86', '49CFR393.55'], items: [
    { id: 't-legs', part: 'landing-gear', name: ['Landing gear', 'Опоры'], look: ['All the way up, crank in its hook.', 'Полностью вверх, ручка в крюке.'], stop: ['Legs down or hanging.', 'Опоры опущены или висят.'] },
    { id: 't-pins', part: 'slider-pin', name: ['Slider pins', 'Пальцы слайдера'], look: ['All four through the rails. Handle locked.', 'Все четыре прошли рельсы. Ручка заперта.'], stop: ['Even one pin is not through.', 'Хоть один палец не вошёл.'] },
    { id: 't-tires', part: 'trailer-tire', inst: 'L1o', name: ['Trailer tires', 'Шины прицепа'], look: ['All eight. Look at the inside edge too, that is where wear hides.', 'Все восемь. Смотреть и внутренний край, износ прячется там.'], stop: ['Flat, cords, or under 2/32 inch.', 'Спущена, корд или меньше 2/32 дюйма.'] },
    { id: 't-hubs', part: 'trailer-hub', inst: 'L1', name: ['Trailer hubs', 'Ступицы прицепа'], look: ['Oil at the line in the window, no oil outside.', 'Масло по метке в окошке, снаружи сухо.'], stop: ['Oil on the wheel, or an empty window.', 'Масло на колесе или пустое окошко.'] },
    { id: 't-springs', part: 'trailer-spring', inst: 'L1', name: ['Trailer springs', 'Рессоры прицепа'], look: ['No broken or shifted leaf.', 'Нет сломанных и сдвинутых листов.'], stop: ['A broken leaf.', 'Сломан лист.'] },
    { id: 't-lights', part: 'trailer-light', name: ['Lights and yellow ABS lamp', 'Огни и жёлтая лампа ABS'], look: ['All lamps work. The ABS lamp lights for a moment and goes out.', 'Все лампы работают. Лампа ABS загорается на мгновение и гаснет.'] },
    { id: 't-doors', part: 'trailer-door', inst: 'L', name: ['Doors and seal', 'Двери и пломба'], look: ['Rods locked top and bottom, seal number written down.', 'Штанги заперты сверху и снизу, номер пломбы записан.'], stop: ['A door that does not lock.', 'Дверь не запирается.'] },
    { id: 't-guard', part: 'rear-guard', name: ['Rear bumper and tape', 'Отбойник и лента'], look: ['ICC bumper straight and tight, red and white tape clean.', 'ICC bumper ровный и крепкий, красно-белая лента чистая.'] },
  ] },
];
export const CHECKS = PRETRIP.flatMap((z) => z.items);
