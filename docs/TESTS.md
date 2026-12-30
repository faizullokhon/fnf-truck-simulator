# Test and performance results

Measured on 30 December 2026 with the finished build.

## What was tested

Chrome, headless, driving the real page like a user:

| Check | Result |
| --- | --- |
| Search, toolbar, views, shortcuts, hide and undo, 5 tours, 3 estimates, exam, certificate, VIN, truck change, links, saved progress, reset | 86 checks, 0 failed |
| VIN lookup (facts, recalls, typing mistakes, unknown VIN, no internet, Russian), toolbar arrows, menus on a phone | 29 checks, 0 failed. Uses recorded NHTSA answers |
| All 30 driver calls played to the end | 182 checks, 0 failed |
| Every page of all 212 parts in English and Russian, 8 animations, quizzes, 30 problems | 0 failed |
| Exam with one safety mistake at a high score | fails, as it should |
| Exam under 85% | fails, as it should |
| `npm run check:data` (parts, texts, translations, links, sources, search words) | 0 problems |
| Offline single file opened from disk, truck changed | works |
| Screens looked at: 1440, 1366, 1280, 820 (tablet), 844x390 (phone on its side), 390 and 360 px, English and Russian | no sideways scroll |
| All 13 hoods against the engine | clear, apart from the lower ends of the hood struts, which are bolted to the hood |

Run them yourself: `npm run build`, `npm run preview`, then `npm test` in another window.

## Load

| | Size |
| --- | --- |
| First visit | about 8.3 MB (model 7.6 MB, code 0.6 MB, fonts 0.1 MB) |
| Changing the truck | about 0.5 MB, then kept in memory |
| Heaviest view, whole truck | about 625,000 triangles in about 710 draw calls |
| Engine bay | about 390,000 triangles in about 475 draw calls |
| Memory after changing trucks 7 times | flat (822 to 823 meshes, 17 textures) |

The picture is redrawn only when something moves, so an open tab does not heat the laptop. Automatic quality drops the resolution and shadows on slow computers.

## Not tested

- **Speed on a typical Windows office laptop.** On a MacBook Pro with an M4 chip it ran at 120 frames per second, whole truck and engine bay, in a 751x804 window. That is a fast computer. Open the site on the slowest laptop in the office, turn the truck and open the hood. If it stutters, set Graphics to Low.
- Safari, Firefox and real phones. The layout was checked in Chrome at phone sizes only.
- Screen readers.
