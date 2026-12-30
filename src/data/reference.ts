import type { Family, FamilyId, Lamp, LampId, SystemId, T } from '../types';

export const SYSTEMS: { id: SystemId; name: T; blurb: T }[] = [
  { id: 'engine', name: ['Engine', 'Двигатель'], blurb: ['Detroit DD15-type inline six', 'Рядная «шестёрка» типа Detroit DD15'] },
  { id: 'cooling', name: ['Cooling and AC', 'Охлаждение и кондиционер'], blurb: ['Keeps the engine near 175–195 °F', 'Держит двигатель около 79–91 °C'] },
  { id: 'fuel', name: ['Fuel', 'Топливная система'], blurb: ['From the tanks to the injectors', 'От баков до форсунок'] },
  { id: 'intake', name: ['Air intake and turbo', 'Впуск и турбина'], blurb: ['Clean air in, boost to the engine', 'Чистый воздух и наддув'] },
  { id: 'electrical', name: ['Electrical', 'Электрика'], blurb: ['Batteries, charging, computers', 'АКБ, зарядка, блоки управления'] },
  { id: 'steering', name: ['Steering', 'Рулевое управление'], blurb: ['From the wheel to the front tires', 'От руля до передних колёс'] },
  { id: 'brakes', name: ['Brakes and air', 'Тормоза и воздух'], blurb: ['Compressed air makes the truck stop', 'Сжатый воздух останавливает грузовик'] },
  { id: 'suspension', name: ['Suspension', 'Подвеска'], blurb: ['Springs, air bags, axle location', 'Рессоры, пневмобаллоны, оси'] },
  { id: 'driveline', name: ['Drivetrain', 'Трансмиссия'], blurb: ['Transmission to the drive wheels', 'От коробки до ведущих колёс'] },
  { id: 'aftertreatment', name: ['Emissions', 'Очистка выхлопа'], blurb: ['EGR, DOC, DPF, SCR and DEF', 'EGR, DOC, DPF, SCR и DEF'] },
  { id: 'wheels', name: ['Tires and wheels', 'Шины и колёса'], blurb: ['Steers, drives, duals', 'Передние, ведущие, спарки'] },
  { id: 'coupling', name: ['Fifth wheel and lines', 'Седло и соединения'], blurb: ['Where the trailer joins', 'Соединение с прицепом'] },
  { id: 'cabin', name: ['Cabin', 'Кабина'], blurb: ['Gauges, controls, sleeper', 'Приборы, управление, спальник'] },
  { id: 'body', name: ['Body and frame', 'Кузов и рама'], blurb: ['Hood, fairings, lights, frame', 'Капот, обтекатели, свет, рама'] },
];
export const sysName = (id: SystemId): T => SYSTEMS.find((s) => s.id === id)!.name;

/** Questions and safety notes shared by parts that fail in the same way. */
export const FAMILIES: Record<FamilyId, Family> = {
  oil: {
    driver: [['What does the oil pressure gauge show right now?', 'Что сейчас показывает давление масла?'], ['Is the red STOP light or the oil light on?', 'Горит красная STOP или лампа масла?'], ['What is the oil level on the dipstick?', 'Какой уровень масла на щупе?'], ['Do you see oil on the ground or on the engine?', 'Видите масло на земле или на двигателе?']],
    shop: [['Photo of the leak or the damaged part', 'Фото течи или повреждённой детали'], ['Oil pressure reading taken with a manual gauge', 'Давление масла по механическому манометру'], ['Fault codes, and an oil sample result if metal was found', 'Коды ошибок и анализ масла, если нашли металл']],
    safety: [['No oil pressure means the engine must be shut off. Do not tell the driver to keep going.', 'Нет давления масла: двигатель нужно заглушить. Не говорите водителю ехать дальше.'], ['Hot oil and turning belts injure people. Inspection is for a parked truck with the engine off.', 'Горячее масло и ремни опасны. Осмотр только на стоянке при выключенном двигателе.']],
  },
  coolant: {
    driver: [['What temperature is on the gauge?', 'Какая температура на приборе?'], ['Is there steam, a sweet smell or fluid on the ground?', 'Есть пар, сладкий запах или жидкость на земле?'], ['What is the level in the surge tank, looking from outside?', 'Какой уровень в бачке, если смотреть снаружи?'], ['Does it overheat uphill, in traffic or all the time?', 'Греется в гору, в пробке или всегда?']],
    shop: [['Pressure test result and where it leaks', 'Результат опрессовки и место течи'], ['Photo of the leaking part before removal', 'Фото текущей детали до снятия'], ['Coolant type and amount added', 'Тип и количество залитого антифриза']],
    safety: [['Never open the pressure cap on a hot engine. Steam and coolant cause severe burns.', 'Никогда не открывать крышку на горячем двигателе. Пар и антифриз дают тяжёлые ожоги.'], ['With the STOP light or a high reading, the truck stays parked until a technician checks it.', 'При лампе STOP или высокой температуре грузовик стоит, пока его не проверит механик.']],
  },
  charging: {
    driver: [['What voltage is showing on the dash?', 'Какое напряжение на панели?'], ['Which warning lights are on?', 'Какие лампы горят?'], ['When did it start, and has the truck been jump-started?', 'Когда началось? Прикуривали ли грузовик?'], ['Any squeal, burning smell or a loose belt?', 'Есть писк, запах гари или болтается ремень?']],
    shop: [['Charging voltage at idle and with load', 'Напряжение зарядки на холостых и под нагрузкой'], ['Battery test printout for each battery', 'Распечатка теста каждой АКБ'], ['Photo of the belt, tensioner and wiring', 'Фото ремня, натяжителя и проводки']],
    safety: [['Belts and the fan can start without warning. Keep hands away while the engine runs.', 'Ремни и вентилятор включаются внезапно. Руки держать подальше при работе двигателя.'], ['A broken belt may also stop the water pump. Watch the temperature gauge.', 'Порванный ремень может остановить помпу. Следите за температурой.']],
  },
  starting: {
    driver: [['Does it crank fast, crank slowly, click, or do nothing?', 'Крутит быстро, медленно, щёлкает или тишина?'], ['Do the dash and headlights go dim when you turn the key?', 'Панель и фары тускнеют при повороте ключа?'], ['What voltage do you see?', 'Какое напряжение видите?'], ['Is the transmission in neutral with the parking brake set?', 'Коробка в нейтрали, стояночный включён?']],
    shop: [['Battery load test and voltage drop on the cables', 'Нагрузочный тест АКБ и падение напряжения на кабелях'], ['Starter draw in amps', 'Ток стартера в амперах'], ['Photo of terminals and cable ends', 'Фото клемм и наконечников']],
    safety: [['Batteries give off explosive gas. No smoking or sparks, and use eye protection.', 'АКБ выделяют взрывоопасный газ. Не курить, без искр, нужны очки.'], ['Jump-starting in the wrong order can damage the alternator and computers. Roadside should do it.', 'Неверный порядок прикуривания портит генератор и блоки. Пусть делает выездной сервис.']],
  },
  wiring: {
    driver: [['Send a photo of the dash with every light and message', 'Пришлите фото панели со всеми лампами и сообщениями'], ['Is it constant or does it come and go over bumps?', 'Постоянно или появляется на кочках?'], ['Was any electrical work done recently?', 'Недавно ремонтировали электрику?'], ['Do you smell burning plastic?', 'Есть запах горелого пластика?']],
    shop: [['Fault codes with full numbers (SPN/FMI)', 'Коды полностью (SPN/FMI)'], ['Photo of the damaged wire, fuse or connector', 'Фото провода, предохранителя или разъёма'], ['Diagnostic time spent and the test steps', 'Время диагностики и что проверяли']],
    safety: [['Smoke or a burning smell: driver gets out, calls 911 if there is fire.', 'Дым или запах гари: водитель выходит из машины, при пожаре звонит 911.'], ['Never fit a bigger fuse to keep it running.', 'Никогда не ставить предохранитель большего номинала.']],
  },
  fuel: {
    driver: [['How much fuel is in the tanks, and where did you last fuel?', 'Сколько топлива и где заправлялись?'], ['Does it crank normally but not start, or stall while driving?', 'Крутит, но не заводится, или глохнет на ходу?'], ['Do you see or smell a leak?', 'Есть течь или запах дизеля?'], ['Is the water-in-fuel light on?', 'Горит лампа воды в топливе?']],
    shop: [['Fuel pressure readings', 'Показания давления топлива'], ['Photo of the filters and any water or dirt', 'Фото фильтров, воды или грязи'], ['Fuel receipt if bad fuel is suspected', 'Чек с заправки, если подозрение на топливо']],
    safety: [['A fuel leak is a fire hazard: engine off, no flares or smoking, and keep it out of drains.', 'Течь топлива опасна пожаром: заглушить, без факелов и курения, не допускать в стоки.'], ['High-pressure fuel can cut skin. Nobody touches a leaking line.', 'Топливо под давлением режет кожу. Текущую трубку не трогать.']],
  },
  intake: {
    driver: [['Did you hear a pop or a hiss before losing power?', 'Был хлопок или шипение перед потерей тяги?'], ['What color is the smoke, if any?', 'Какого цвета дым, если есть?'], ['What boost does the display show under load?', 'Какой наддув на экране под нагрузкой?'], ['Is it weak all the time or only uphill?', 'Нет тяги всегда или только в гору?']],
    shop: [['Boost leak test result', 'Результат проверки на утечку наддува'], ['Photo of the hose, clamp or turbo wheels', 'Фото патрубка, хомута или колёс турбины'], ['Turbo shaft play measurement if they quote a turbo', 'Замер люфта вала, если предлагают турбину']],
    safety: [['Turbo and pipes stay hot long after shutdown.', 'Турбина и трубы долго остаются горячими.'], ['A turbo leaking oil can feed a fire or an engine runaway. Stop and shut down.', 'Турбина, которая гонит масло, может дать пожар или «разнос». Остановиться и заглушить.']],
  },
  exhaust: {
    driver: [['Which lights are on: DPF, high exhaust temperature, check engine?', 'Какие лампы: DPF, высокая температура выхлопа, Check Engine?'], ['When was the last regen and did it finish?', 'Когда была последняя регенерация и закончилась ли она?'], ['Is there a derate or a speed limit message?', 'Есть сообщение об ограничении мощности или скорости?'], ['What color is the smoke?', 'Какого цвета дым?']],
    shop: [['Fault codes and soot level', 'Коды ошибок и уровень сажи'], ['Regen report before and after', 'Отчёт регенерации до и после'], ['Why the filter plugged, not only that it did', 'Почему забился фильтр, а не только факт']],
    safety: [['Parked regen makes exhaust hot enough to start a fire. Park outside, away from grass, people and buildings.', 'При регенерации выхлоп может поджечь траву. Стоять на улице, дальше от травы, людей и зданий.'], ['Never ask for the emissions system to be deleted or bypassed. It is illegal.', 'Никогда не просить отключить или удалить систему очистки. Это незаконно.']],
  },
  def: {
    driver: [['What does the DEF gauge show?', 'Что показывает прибор DEF?'], ['Is the DEF light steady or flashing?', 'Лампа DEF горит или мигает?'], ['What was put in the tank and where?', 'Что залили в бак и где?'], ['Any speed limit message on the display?', 'Есть сообщение об ограничении скорости?']],
    shop: [['DEF quality test result', 'Проверка качества DEF'], ['Codes and NOx sensor readings', 'Коды и показания датчиков NOx'], ['Photo of crystals or a damaged line', 'Фото кристаллов или трубки']],
    safety: [['Diesel in the DEF tank ruins the system. Do not start the engine, call a shop.', 'Дизель в баке DEF губит систему. Не заводить, звонить в сервис.'], ['Do not ignore the DEF warning: the truck will be limited to 5 mph, or 25 mph with the 2026 software.', 'Не игнорировать DEF: скорость ограничат до 5 миль/ч, с прошивкой 2026 года до 25.']],
  },
  air: {
    driver: [['What do both air gauges read, and are they dropping?', 'Что на обоих манометрах, давление падает?'], ['Where does the hiss come from: cab, behind the cab, drive axles or trailer?', 'Откуда шипит: кабина, за кабиной, ведущие оси, прицеп?'], ['Does it leak all the time or only with the brake pedal down?', 'Травит всегда или только при нажатой педали?'], ['Do the yellow and red knobs stay in?', 'Жёлтая и красная ручки держатся нажатыми?']],
    shop: [['Where the leak is and a photo of the part', 'Где утечка и фото детали'], ['Build-up time and leak-down test result', 'Время набора и тест на падение давления'], ['Pushrod stroke at each wheel after the repair', 'Ход штока на каждом колесе после ремонта']],
    safety: [['Do not move the truck with low air. Park, chock the wheels, call for service.', 'Не двигать грузовик при низком давлении. Встать, поставить башмаки, вызвать сервис.'], ['Never crawl under a truck that is held only by air, and never open a spring brake chamber.', 'Не лезть под грузовик, который держится на воздухе, и не вскрывать энергоаккумулятор.'], ['Caging a spring brake is a job for a qualified technician only.', 'Растормаживать энергоаккумулятор может только квалифицированный механик.']],
  },
  suspension: {
    driver: [['Does the truck sit level? Which corner is low?', 'Грузовик стоит ровно? Какой угол просел?'], ['Is there a hiss near the rear axles?', 'Шипит у задних осей?'], ['Did you hit a pothole, curb or debris?', 'Был удар о яму, бордюр или предмет?'], ['Loaded or empty? What is the weight?', 'Гружёный или пустой? Какой вес?']],
    shop: [['Photo of the broken part in place', 'Фото сломанной детали на месте'], ['Ride height measurement', 'Замер высоты подвески'], ['Alignment printout if axle parts were replaced', 'Распечатка сход-развала, если меняли детали оси']],
    safety: [['A truck leaning on its suspension can drop without warning. Nobody goes under it.', 'Грузовик с повреждённой подвеской может упасть. Под него нельзя лезть.'], ['A flat air bag can let tires rub the frame and catch fire.', 'При спущенном баллоне шины могут тереть раму и загореться.']],
  },
  steering: {
    driver: [['Is the wheel heavy, loose or shaking?', 'Руль тяжёлый, болтается или трясётся?'], ['Did it change suddenly or slowly?', 'Изменилось резко или постепенно?'], ['Any red or brown fluid on the ground at the front left?', 'Есть красная или коричневая жидкость спереди слева?'], ['Are you safely parked now?', 'Вы сейчас безопасно припаркованы?']],
    shop: [['Free play measurement', 'Замер люфта'], ['Photo or video of the loose joint', 'Фото или видео люфта'], ['Alignment printout after the repair', 'Распечатка сход-развала после ремонта']],
    safety: [['Any loss of steering control means the truck does not move until repaired.', 'Любая потеря управления: грузовик не едет до ремонта.'], ['Steering defects are out-of-service items at an inspection.', 'Неисправность рулевого на инспекции: запрет движения.']],
  },
  driveline: {
    driver: [['At what speed does it vibrate or make noise?', 'На какой скорости вибрация или шум?'], ['Is there a clunk when you take off?', 'Есть удар при старте?'], ['Does the engine rev without the truck moving?', 'Двигатель ревёт, а грузовик стоит?'], ['Any oil under the rear axles?', 'Есть масло под задними мостами?']],
    shop: [['Photo of the worn joint, bearing or metal in the oil', 'Фото крестовины, подшипника или металла в масле'], ['Oil level found and amount added', 'Какой был уровень и сколько долили'], ['Are the other joints worn too?', 'Остальные соединения тоже изношены?']],
    safety: [['A loose driveshaft can fall and hit air lines and tanks. Stop driving.', 'Незакреплённый кардан может упасть и пробить трубки и баки. Прекратить движение.'], ['Before towing, a professional removes the driveshaft or axle shafts to protect the transmission.', 'Перед буксировкой специалист снимает кардан или полуоси, чтобы не убить коробку.']],
  },
  trans: {
    driver: [['What does the display show: gear, N, or a warning?', 'Что на экране: передача, N или предупреждение?'], ['What is the air pressure and voltage?', 'Какое давление воздуха и напряжение?'], ['Did it happen after a stop or while driving?', 'Случилось после остановки или на ходу?'], ['Did you try key off for a minute and start again?', 'Пробовали выключить зажигание на минуту и завести снова?']],
    shop: [['Transmission codes', 'Коды коробки'], ['Clutch wear reading from the computer', 'Износ сцепления по компьютеру'], ['Gear oil condition and level', 'Состояние и уровень масла']],
    safety: [['A truck that will not hold gear can roll. Parking brake on, wheels chocked.', 'Грузовик без передачи может покатиться. Стояночный тормоз и башмаки.'], ['If it is stuck on a live lane, safety comes first: four-ways, triangles, 911 if needed.', 'Если встал на полосе: сначала безопасность, аварийка, знаки, при нужде 911.']],
  },
  wheelend: {
    driver: [['Which wheel, inside or outside, driver or passenger side?', 'Какое колесо, внутри или снаружи, со стороны водителя или пассажира?'], ['Is there oil on the wheel or brake?', 'Есть масло на колесе или тормозе?'], ['Do you see smoke or smell burning?', 'Есть дым или запах гари?'], ['Send a photo of the hub and the inside of the wheel', 'Пришлите фото ступицы и внутренней стороны колеса']],
    shop: [['Photo of the seal, bearings and brake linings', 'Фото сальника, подшипников и накладок'], ['Were the brakes soaked with oil? Are both sides being replaced?', 'Тормоза в масле? Меняют обе стороны?'], ['Bearing adjustment reading after assembly', 'Замер зазора подшипника после сборки']],
    safety: [['A leaking seal or hot hub can cause a wheel fire or a lost wheel. Do not keep driving.', 'Течь сальника или горячая ступица: пожар или потеря колеса. Дальше не ехать.'], ['A hot hub burns skin. Feel for heat without touching.', 'Горячая ступица обжигает. Проверять тепло, не касаясь.']],
  },
  tire: {
    driver: [['Which position: steer, drive or trailer, inside or outside?', 'Какая позиция: передняя, ведущая или прицеп, внутри или снаружи?'], ['Photo of the tire size on the sidewall', 'Фото размера на боковине'], ['Is the rim damaged? Are the mud flap, air lines or lights damaged?', 'Диск цел? Брызговик, шланги, свет целы?'], ['Exact location: highway, mile marker, direction', 'Точное место: трасса, миля, направление']],
    shop: [['Tire brand, size, new or retread', 'Марка, размер, новая или восстановленная'], ['Photo of the old tire and the DOT number of the new one', 'Фото старой шины и номер DOT новой'], ['Lug nut torque and re-torque instructions', 'Момент затяжки и когда протянуть']],
    safety: [['Never drive on a flat steer tire. The truck waits for roadside service.', 'Нельзя ехать на спущенной передней шине. Ждём выездной сервис.'], ['A truck tire can explode while being inflated. Only trained people with a cage or safety line do it.', 'Шина может взорваться при накачке. Только обученный человек и с защитой.'], ['On the shoulder: four-way flashers now, triangles within 10 minutes (49 CFR 392.22).', 'На обочине: сразу аварийка, знаки в течение 10 минут (49 CFR 392.22).']],
  },
  coupling: {
    driver: [['Is the trailer loaded, and are you on level ground?', 'Прицеп гружёный? Стоите на ровном месте?'], ['Is there a gap between the fifth wheel and the trailer?', 'Есть щель между седлом и прицепом?'], ['Can you see the jaws closed around the kingpin?', 'Видно, что захваты закрыты вокруг шкворня?'], ['Did you do a tug test?', 'Делали проверку рывком?']],
    shop: [['Photo of the jaws and the wear measurement', 'Фото захватов и замер износа'], ['Was it cleaned, adjusted or rebuilt?', 'Почистили, отрегулировали или перебрали?'], ['Part numbers of the rebuild kit', 'Номера деталей ремкомплекта']],
    safety: [['Nobody stands between the tractor and the trailer while the truck can move.', 'Никто не стоит между тягачом и прицепом, если грузовик может двигаться.'], ['If the lock cannot be confirmed by eye, the truck does not leave.', 'Если замок не виден закрытым, грузовик не выезжает.']],
  },
  cabin: {
    driver: [['Photo or short video of what you see', 'Фото или короткое видео'], ['When did it start?', 'Когда началось?'], ['Does it happen with the engine on, off, or both?', 'При работающем двигателе, выключенном или всегда?'], ['Can you rest and drive safely tonight?', 'Сможете безопасно отдохнуть и ехать?']],
    shop: [['What was tested before parts were replaced', 'Что проверили до замены деталей'], ['Warranty check on the unit', 'Проверка гарантии на узел'], ['Refrigerant amount added, if AC', 'Сколько фреона добавили, если кондиционер']],
    safety: [['Cab too hot or too cold to rest in is a safety problem. Plan a stop or a hotel.', 'В кабине слишком жарко или холодно для отдыха: это вопрос безопасности. Нужна стоянка или отель.'], ['Fumes in the cab: windows open, engine off, driver out.', 'Газы в кабине: открыть окна, заглушить, выйти.']],
  },
  body: {
    driver: [['Photos from three sides, one wide and two close', 'Фото с трёх сторон: одно общее, два крупно'], ['Is anything hanging, rubbing or about to fall?', 'Что-то висит, трётся или может упасть?'], ['How did it happen? Is there a police report?', 'Как это случилось? Есть протокол полиции?'], ['Is anyone hurt?', 'Кто-нибудь пострадал?']],
    shop: [['Repair or replace, and why', 'Ремонт или замена, и почему'], ['Paint and labor listed separately', 'Покраска и работа отдельными строками'], ['New, used or aftermarket panel', 'Панель новая, б/у или аналог']],
    safety: [['Loose panels must be secured or removed before moving.', 'Болтающиеся панели закрепить или снять до движения.'], ['An open hood can fall. Check the strut or lock before reaching inside.', 'Открытый капот может упасть. Проверьте упор до работы внутри.']],
  },
};

export const LAMPS: Record<LampId, Lamp> = {
  cel: { color: 'amber', label: 'CHECK', name: ['Check engine', 'Check Engine'], meaning: ['A fault is stored. Get the code and plan a check soon.', 'Есть код ошибки. Узнать код и запланировать проверку.'] },
  stop: { color: 'red', label: 'STOP', name: ['Stop engine', 'STOP (стоп двигатель)'], meaning: ['Serious fault. Pull over safely and shut down. The engine may shut off by itself within about 30 seconds.', 'Серьёзная неисправность. Безопасно остановиться и заглушить. Двигатель может сам заглохнуть примерно через 30 секунд.'] },
  mil: { color: 'amber', label: 'MIL', name: ['Emissions fault (MIL)', 'Неисправность по выбросам (MIL)'], meaning: ['A problem in an emissions part.', 'Проблема в системе контроля выбросов.'] },
  oil: { color: 'red', label: 'OIL', name: ['Low oil pressure', 'Низкое давление масла'], meaning: ['Shut the engine off to save it.', 'Заглушить двигатель, чтобы его спасти.'] },
  'coolant-temp': { color: 'red', label: 'TEMP', name: ['High coolant temperature', 'Высокая температура'], meaning: ['Engine is overheating. Stop safely.', 'Двигатель перегревается. Безопасно остановиться.'] },
  'coolant-low': { color: 'red', label: 'COOL', name: ['Low coolant level', 'Низкий уровень антифриза'], meaning: ['Coolant is missing. Look for a leak, do not open a hot cap.', 'Не хватает антифриза. Искать течь, горячую крышку не открывать.'] },
  battery: { color: 'red', label: 'BATT', name: ['Charging / battery', 'Зарядка / АКБ'], meaning: ['The alternator is not charging as it should.', 'Генератор не заряжает как надо.'] },
  air: { color: 'red', label: 'AIR', name: ['Low brake air pressure', 'Низкое давление воздуха'], meaning: ['Below about 70 psi. The truck must stop and not be moved.', 'Ниже примерно 70 psi. Остановиться и не двигаться.'] },
  brake: { color: 'red', label: 'PARK', name: ['Parking brake', 'Стояночный тормоз'], meaning: ['Spring brakes are applied.', 'Стояночный тормоз включён.'] },
  abs: { color: 'amber', label: 'ABS', name: ['ABS fault', 'Неисправность ABS'], meaning: ['ABS is off, normal brakes still work. Repair soon.', 'ABS отключена, обычные тормоза работают. Скоро ремонтировать.'] },
  def: { color: 'amber', label: 'DEF', name: ['Low or bad DEF', 'Мало DEF или плохой DEF'], meaning: ['Refill or check DEF before the engine is limited.', 'Долить или проверить DEF до ограничения мощности.'] },
  dpf: { color: 'amber', label: 'DPF', name: ['DPF regeneration needed', 'Нужна регенерация DPF'], meaning: ['The filter is filling with soot. Flashing means do it as soon as possible.', 'Фильтр забивается сажей. Мигает: сделать как можно скорее.'] },
  hest: { color: 'amber', label: 'HEST', name: ['High exhaust temperature', 'Высокая температура выхлопа'], meaning: ['The exhaust is very hot. Park away from anything that can burn.', 'Выхлоп очень горячий. Стоять дальше от горючего.'] },
  fuel: { color: 'amber', label: 'FUEL', name: ['Low fuel', 'Мало топлива'], meaning: ['Less than one eighth of a tank.', 'Меньше 1/8 бака.'] },
  'water-fuel': { color: 'amber', label: 'WIF', name: ['Water in fuel', 'Вода в топливе'], meaning: ['Water has collected in the separator.', 'В сепараторе собралась вода.'] },
  trans: { color: 'amber', label: 'TRANS', name: ['Transmission fault', 'Неисправность коробки'], meaning: ['A fault in the automated transmission.', 'Неисправность автоматизированной коробки.'] },
};

export const STATUS: Record<'v' | 'r' | 's', { name: T; note: T }> = {
  v: { name: ['Location verified', 'Место подтверждено'], note: ['The side or position is stated in a Detroit or Freightliner manual. The shape is still our own model.', 'Сторона или место указаны в руководстве Detroit или Freightliner. Форма детали наша.'] },
  r: { name: ['Representative', 'Типовое'], note: ['Typical shape and position for this type of truck. Check the real truck before relying on it.', 'Типичная форма и место для такого грузовика. Проверяйте на реальной машине.'] },
  s: { name: ['Simplified', 'Упрощено'], note: ['Simplified on purpose to explain how it works.', 'Намеренно упрощено, чтобы показать принцип.'] },
};

export const SOURCES: { id: string; title: string; url: string; used: T }[] = [
  { id: 'DDC-SVC-MAN-0189', title: 'Detroit DD Heavy Duty Platform Operator’s Manual (2025)', url: 'https://dtnacontent-dtna.prd.freightliner.com/content/dam/public/dtna-servicelit/ddc/pdfs/OperatorsManual/DDPlatform/DDC-SVC-MAN-0189_2025.pdf', used: ['DD15 left and right side views (Fig. 11–12), 1-Box sensors (Fig. 29), oil pressure limits, thermostat on the inlet side, regeneration safety', 'Виды DD15 слева и справа (рис. 11–12), датчики 1-Box (рис. 29), нормы давления масла, термостат на входе, безопасность регенерации'] },
  { id: 'NC-DM', title: 'Freightliner New Cascadia Driver’s Manual', url: 'https://dtnacontent-dtna.prd.freightliner.com/content/dam/public/dtna-servicelit/dtna/pdfs/en_us/freightliner/drivers-manuals/New%20Cascadia%20Driver%27s%20Manual_.pdf', used: ['Hood latches and struts, VPDM and sSAM location (Fig. 11.5), DEF tank side, gauges and warning lights, air pressure limits, dash valves', 'Защёлки и упоры капота, место VPDM и sSAM (рис. 11.5), сторона бака DEF, приборы и лампы, давление воздуха, ручки на панели'] },
  { id: 'FTL-SPEC', title: 'Freightliner Fourth Generation Cascadia specifications', url: 'https://www.freightliner.com/trucks/cascadia/specifications/fourth-generation/', used: ['126-inch BBC, 72-inch raised roof sleeper, engine and transmission options, AirLiner rear suspension', '126 дюймов BBC, спальник 72 дюйма с высокой крышей, варианты двигателя и коробки, подвеска AirLiner'] },
  { id: 'TSB-09-038', title: 'Freightliner Service Bulletin 09-038 (NHTSA MC-10181322)', url: 'https://static.nhtsa.gov/odi/tsbs/2020/MC-10181322-0001.pdf', used: ['New Cascadia air filter housing sits above the valve cover', 'Корпус воздушного фильтра New Cascadia стоит над клапанной крышкой'] },
  { id: '49CFR393.75', title: '49 CFR 393.75 Tires', url: 'https://www.ecfr.gov/current/title-49/section-393.75', used: ['Tread depth: 4/32 in on steer tires, 2/32 in on others', 'Глубина протектора: 4/32 дюйма на передних, 2/32 на остальных'] },
  { id: '49CFR392.22', title: '49 CFR 392.22 Emergency signals', url: 'https://www.ecfr.gov/current/title-49/section-392.22', used: ['Flashers at once, warning devices within 10 minutes, placement distances', 'Аварийка сразу, знаки в течение 10 минут, расстояния'] },
  { id: '49CFR396.7', title: '49 CFR 396.7 Unsafe operations forbidden', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-III/subchapter-B/part-396/section-396.7', used: ['A truck likely to break down or cause an accident must not be operated', 'Нельзя ехать на грузовике, который может сломаться или вызвать аварию'] },
  { id: '49CFR393.51', title: '49 CFR 393.51 Low air warning', url: 'https://www.ecfr.gov/current/title-49/section-393.51', used: ['Low air warning requirement', 'Требование к сигналу низкого давления'] },
  { id: 'TMC', title: 'ATA Technology & Maintenance Council / FleetNet roadside study, Heavy Duty Trucking', url: 'https://www.truckinginfo.com/10143404/4-ways-to-improve-fleet-uptime', used: ['Tires, brakes, engine, lights and exhaust cause most roadside repairs', 'Шины, тормоза, двигатель, свет и выхлоп: главные причины ремонтов на дороге'] },
  { id: 'CDL-AIR', title: 'Georgia Commercial Driver’s Manual, section 5.2 Dual Air Brake', url: 'https://dds.georgia.gov/node/34456', used: ['Allowed air loss per minute', 'Допустимая потеря воздуха в минуту'] },
  { id: '49CFR393.9', title: '49 CFR 393.9 Lamps operable', url: 'https://www.ecfr.gov/current/title-49/section-393.9', used: ['Required lamps must work at all times', 'Обязательные огни должны работать всегда'] },
  { id: '49CFR396.9', title: '49 CFR 396.9 Inspection and out-of-service', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-III/subchapter-B/part-396/section-396.9', used: ['No driving until out-of-service repairs are complete', 'Не ехать до завершения ремонта по OOS'] },
  { id: '49CFR565.15', title: '49 CFR 565.15 VIN content', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-565/subpart-B/section-565.15', used: ['Model year letter and check digit in the VIN', 'Буква года и контрольная цифра в VIN'] },
  { id: 'EPA-DEF', title: 'EPA fact sheet 420-F-25-011: DEF inducement guidance (August 2025)', url: 'https://www.epa.gov/system/files/documents/2025-08/420f25011.pdf', used: ['New DEF limits: 25 mph instead of 5 mph at the last stage', 'Новые лимиты DEF: 25 миль/ч вместо 5 на последнем этапе'] },
  { id: 'DTNA-DEF', title: 'Daimler Truck North America: updated DEF software (June 2026)', url: 'https://northamerica.daimlertruck.com/news-stories/2026/daimler-truck-north-america-to-equip-vehicles-with-updated-def-inducement-software-aligned-with-epa-guidance', used: ['Which Detroit engines get the update', 'Какие моторы Detroit получают обновление'] },
  { id: 'FW-PDEF', title: 'FreightWaves: PACCAR DEF update', url: 'https://www.freightwaves.com/news/paccar-is-raising-the-def-limp-mode-speed-from-5-mph-to-25-mph-it-is-part-of-the-biggest-rollback-of-diesel-emissions-enforcement-in-years', used: ['DEF update for Kenworth and Peterbilt', 'Обновление DEF для Kenworth и Peterbilt'] },
  { id: 'TT-VDEF', title: 'Transport Topics: Mack and Volvo DEF update schedule', url: 'https://www.ttnews.com/articles/mack-vtna-def-updates-2026', used: ['DEF update for Volvo', 'Обновление DEF для Volvo'] },
  { id: 'FO-2018', title: 'Fleet Owner: all-new 2018 Cascadia', url: 'https://www.fleetowner.com/equipment/freightliner-debuts-all-new-2018-cascadia', used: ['Old Cascadia stayed in production next to the new one; new dash', 'Старая Cascadia выпускалась вместе с новой; новая панель'] },
  { id: 'HDT-2018', title: 'Heavy Duty Trucking: test drive of the new Cascadia', url: 'https://www.truckinginfo.com/157086/test-drive-freightliners-new-cascadia', used: ['New hood, grille and bumper from model year 2018', 'Новый капот, решётка и бампер с 2018 модельного года'] },
  { id: 'CCJ-5G', title: 'CCJ: fifth-generation Cascadia', url: 'https://www.ccjdigital.com/trucks/article/15704713/2025-freightliner-cascadia-gets-fifthgeneration-update', used: ['Radars, camera, MirrorCam, start of production', 'Радары, камера, MirrorCam, начало выпуска'] },
  { id: 'FM-2026', title: 'Fleet Maintenance: first impressions of the 2026 Cascadia', url: 'https://fleetmaintenance.com/equipment/article/55342163/first-impressions-of-2026-cascadia', used: ['2026 model year is the fifth generation, new hood', '2026 модельный год: пятое поколение, новый капот'] },
  { id: 'FW-VNL', title: 'FreightWaves: Volvo VNL 2018 series', url: 'https://www.freightwaves.com/news/volvo-unveils-new-line-of-trucks', used: ['VNL 740, 760, 860 and I-Shift', 'VNL 740, 760, 860 и I-Shift'] },
  { id: 'CCJ-760', title: 'CCJ: VNL 670 to VNL 760 transition', url: 'https://www.ccjdigital.com/business/article/14936691/volvo-finishes-production-transition-to-new-vnl-760', used: ['When the older body ended; dash display', 'Когда закончился старый кузов; экран на панели'] },
  { id: 'CCJ-VNL', title: 'CCJ: next-generation VNL', url: 'https://www.ccjdigital.com/trucks/article/15662569/volvo-rolls-out-redesigned-volvo-vnl', used: ['About 90% new', 'Новый примерно на 90%'] },
  { id: 'TT-VNL', title: 'Transport Topics: redesigned VNL', url: 'https://ttnews.com/articles/volvo-redesign-class-8-vnl', used: ['D13 only, wedge-shaped cab', 'Только D13, клиновидная кабина'] },
  { id: 'TT-24V', title: 'Transport Topics: early look at the VNL', url: 'https://ttnews.com/articles/volvo-early-look-vnl', used: ['24-volt battery system', '24-вольтовая система'] },
  { id: 'VOLVO-VNL', title: 'Volvo Trucks: VNL history', url: 'https://www.volvotrucks.ca/en-ca/trucks/vnl/', used: ['I-Shift standard since 2013', 'I-Shift в стандарте с 2013 года'] },
  { id: 'VOLVO-BBI', title: 'Volvo Body Builder Instructions VNL, section 2', url: 'https://www.volvotrucks.us/media/vtna/files/shared/body-builder/manuals/2025/section-2.pdf', used: ['Which side D13 parts are on', 'На какой стороне детали D13'] },
  { id: 'MX13-OM', title: 'PACCAR MX-13 Operator’s Manual, engine component locations', url: 'https://www.manualslib.com/manual/1062288/Paccar-Mx-13.html?page=83', used: ['Turbo, oil filter and oil cooler on the right side', 'Турбина, масляный фильтр и охладитель справа'] },
  { id: 'CCJ-T680', title: 'CCJ: updated T680 test drive', url: 'https://www.ccjdigital.com/test-drives/article/15042893/kenworth-t680-gets-technology-and-aerodynamics-update', used: ['T680 history, screen check of 13 systems', 'История T680, проверка 13 систем'] },
  { id: 'HDT-T680', title: 'Heavy Duty Trucking: T680 Next Generation', url: 'https://www.truckinginfo.com/articles/kenworth-t680-next-generation-deep-dive', used: ['New hood, bumper and fairings', 'Новый капот, бампер и обвес'] },
  { id: 'FE-T680', title: 'Fleet Equipment: next generation T680', url: 'https://www.fleetequipmentmag.com/kenworth-details-next-generation-t680-on-highway-truck/', used: ['8-inch narrower hood, 15-inch display', 'Капот уже на 8 дюймов, экран 15 дюймов'] },
  { id: 'CCJ-579', title: 'CCJ: updated Model 579', url: 'https://www.ccjdigital.com/trucks/article/15042839/peterbilt-debuts-new-refreshed-579', used: ['Three-piece hood', 'Капот из трёх частей'] },
  { id: 'FW-579', title: 'FreightWaves: Model 579 redesign', url: 'https://www.freightwaves.com/news/peterbilt-reveals-major-redesign-of-flagship-class-8-model-579', used: ['Engines and 15-inch dash', 'Моторы и панель 15 дюймов'] },
  { id: 'TT-LT', title: 'Transport Topics: LT Series history', url: 'https://www.ttnews.com/articles/traton-teases-cab-overhaul', used: ['LT replaced the ProStar, engine options', 'LT сменил ProStar, варианты моторов'] },
  { id: 'CCJ-LT', title: 'CCJ: LT update and S13', url: 'https://www.ccjdigital.com/test-drives/article/15295615/international-debuts-newlook-lt-series', used: ['New front end, X15 more common than A26', 'Новый перёд, X15 чаще, чем A26'] },
  { id: 'HDT-LT', title: 'Heavy Duty Trucking: LT with the S13 powertrain', url: 'https://www.truckinginfo.com/news/navistar-updates-international-lt-series', used: ['13-liter S13, 14-speed gearbox, own aftertreatment', 'S13 13 л, коробка 14 ступеней, своя очистка'] },
  { id: 'HDT-LTD', title: 'Heavy Duty Trucking: LT test drive', url: 'https://www.truckinginfo.com/articles/test-drive-internationals-driver-centric-lt', used: ['LT looks like the ProStar it replaces', 'LT похож на ProStar, который сменил'] },
];
