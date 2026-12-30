/** Writes docs/ACCURACY.md and docs/components.csv from the live data. Run: npm run docs */
import { writeFileSync } from 'node:fs';
import { COMPONENTS } from '../src/data/components';
import { SOURCES, STATUS, SYSTEMS } from '../src/data/reference';
import { GENERATIONS } from '../src/data/fleet';
import { SAFETY } from '../src/data/training';
import { ISSUES } from '../src/data/issues';
import { SCENARIOS } from '../src/data/scenarios';

const n = (k: 'v' | 'r' | 's') => COMPONENTS.filter((c) => c.status === k).length, md: string[] = [], w = (...x: string[]) => md.push(...x);
w('# Accuracy and verification checklist', '', 'What is confirmed, what is not, and what a qualified person still has to check. The same list is in the app under Training, Accuracy register.', '',
  '## What the 3D truck is', '', '- Our own geometry, built from published dimensions and manual drawings. It is not maker CAD and not an exact copy.', '- The engine bay, chassis and cabin are one shared model: 2020 Freightliner Cascadia 126, 72-inch raised roof, 6x4, Detroit DD15, DT12.', '- The other 12 trucks change only the outside: hood, fenders, grille, lamps, bumper, hood mirrors, sun visor and roof. Under the hood they still show the Cascadia DD15. The app says so and lists what is different on Volvo D13, PACCAR MX-13 and International A26.', '- The front brakes are discs and the rear brakes drums, on purpose, to teach both. Real trucks usually have one type.', '',
  '| Level | Parts | Meaning |', '| --- | --- | --- |', ...(['v', 'r', 's'] as const).map((k) => `| ${STATUS[k].name[0]} | ${n(k)} | ${STATUS[k].note[0]} |`), `| Varies by truck | ${COMPONENTS.filter((c) => c.config).length} | Counted above as well. Place or presence depends on how the truck was ordered. |`, '',
  '## To be checked by a person before staff rely on it', '', 'Nobody qualified has reviewed this content yet. Suggested reviewers: a diesel technician for parts and symptoms, the safety manager for the rules.', '',
  `- [ ] All ${SAFETY.length} safety questions and their answers`, `- [ ] The "stop or go" advice in all ${ISSUES.length} common problems`, `- [ ] The right and wrong answers in all ${SCENARIOS.length} driver calls`, '- [ ] Company rules: who approves a tow, who calls the shop, spending limits', '- [ ] Two or three real trucks from the fleet compared with the model, with photos', '- [ ] Unit numbers and years of the trucks that are not Freightliner (their years were not in the data)', '- [ ] 2018 and 2019 Cascadias: check each one, both the old and the new body were sold in those years', '- [ ] USDOT and MC numbers on the doors', '- [ ] Russian wording, by someone who works with Russian-speaking drivers', '',
  '## Deliberate limits', '', '- A symptom is never shown as a diagnosis. The app lists what it could be and what to check.', '- No screen tells a driver that a truck is safe to keep driving.', '- Repair times and costs are not given, because no source for them was checked. All prices in the estimates are invented and labelled as training samples.', '- 10 of the 30 driver calls in the brief are written as calls. The other topics are covered in the common problems, some of them together on one page.', '',
  '## Trucks and years', '', '| Truck | Years in the app | Sources |', '| --- | --- | --- |', ...GENERATIONS.map((g) => `| ${g.name[0]} | ${g.years[0]}${g.years.length > 1 ? `–${g.years[g.years.length - 1]}` : ''} | ${g.src.join(', ')} |`), '',
  '## Parts by level', '', ...SYSTEMS.flatMap((y) => { const p = COMPONENTS.filter((c) => c.sys === y.id); return [`### ${y.name[0]}`, '', '| Part | Level | Varies |', '| --- | --- | --- |', ...p.map((c) => `| ${c.name[0]} | ${STATUS[c.status].name[0]} | ${c.config ? 'yes' : ''} |`), '']; }),
  '## Sources', '', ...SOURCES.map((s) => `- **${s.id}**: [${s.title}](${s.url}). Used for: ${s.used[0]}`), '');
writeFileSync('docs/ACCURACY.md', md.join('\n'));
const q = (x: unknown) => `"${String(x).replace(/"/g, '""')}"`, cols = ['id', 'system', 'name_en', 'name_ru', 'mechanic', 'driver', 'location_en', 'location_ru', 'purpose_en', 'purpose_ru', 'how_en', 'how_ru', 'level', 'varies'];
writeFileSync('docs/components.csv', '\ufeff' + [cols.join(','), ...COMPONENTS.map((c) => [c.id, c.sys, ...c.name, c.mechanic, c.driver, ...c.location, ...c.purpose, ...c.how, STATUS[c.status].name[0], c.config ? 'yes' : ''].map(q).join(','))].join('\n'));
console.log('docs written', COMPONENTS.length);
