# FNF Global Fleet Training Simulator

An interactive 3D truck for people who help US drivers by phone and have never stood next to a semi. English and Russian.

- 253 parts: a 3D tractor (open the hood, X-ray, take it apart, isolate, hide, search, walk around, sit in the cab) and a 53 ft trailer with its sliding tandem, springs, brakes and hubs
- 13 truck bodies by make and year (2015 to 2026), chosen by hand or from a VIN
- VIN lookup for any US truck or trailer: year, make, model, cab, engine, plant, and the recalls for that model and year
- Tire wear guide, pre-trip checklist, and a page with normal numbers and service intervals
- 6 guided tours, 14 system animations, 35 common driver problems with first steps, 18 frequent questions
- 30 driver calls, 3 repair estimates, 4 quizzes, a final exam (85% and every safety question right) and a PDF certificate

## Run it

Needs Node.js 20.19 or newer.

    npm install
    npm run dev          # http://localhost:5173
    npm run build        # finished site in dist/
    npm run preview      # look at dist/ locally
    npm run check:data   # every part, tour, call, problem and source fits together
    npm test             # needs Chrome and `npm run preview` running in another window
    npm run docs         # rewrite docs/ACCURACY.md and docs/components.csv
    npm run build:single # one HTML file that opens without a server (about 35 MB)

## Put it online

It is a static site. No server, database or keys.

**Vercel, from this folder:** `npx vercel`, pick the team, then `npx vercel --prod`.
**Vercel, from GitHub:** push this folder to a repository, then Vercel, Add New, Project, and pick it. Every push then updates the site.
**Any other host:** upload `dist/`. Opening `dist/index.html` straight from disk does not work; use `build:single` for that.

`vercel.json` and `robots.txt` ask search engines not to list the site. That is not a lock: anyone with the link can open it. For a login, turn on Vercel Authentication or Password Protection in the project settings.

## Where things are

| Folder | What |
| --- | --- |
| `src/data/components/` | the part database, one file per system |
| `src/data/issues.ts`, `scenarios.ts`, `scenarios-more.ts`, `estimates.ts`, `quiz.ts`, `training.ts`, `tours.ts`, `wear.ts`, `pretrip.ts`, `specs.ts` | problems, calls, estimates, tests, tours, tire wear, pre-trip checklist, numbers |
| `src/data/fleet.ts` | trucks, years, how to tell them apart, VIN check without internet |
| `src/data/vin.ts` | VIN lookup and recalls from NHTSA (free, no key) |
| `src/data/reference.ts` | systems, accuracy levels, 47 sources |
| `src/scene/` | the 3D viewer |
| `src/ui/` | panels and toolbar |
| `blender/` | scripts that build the truck and the trailer, with `cascadia-2020.blend` and `trailer.blend` |
| `tests/` | browser tests: flows, every page, all 30 calls, VIN, the trailer, and whether every part stands in its place and feels clicks |
| `public/models/` | the finished models |

## Change or add

**Text:** every text is a pair, `['English', 'Russian']`. Edit, then run `npm run check:data`.

**A part's shape in Blender:** open `blender/cascadia-2020.blend`. Objects are named `part-id#side`; the app finds parts by that name, so keep it. For a lasting change edit the script (`engine.py`, `chassis.py`, `cab.py`, `body.py`, `trailer.py`).

**Rebuild the models:** Python 3.13, `pip install bpy==5.3.1 embreex trimesh`, then

    npm run model:build
    python3 blender/build_trailer.py
    npm run model:pack

**Add a truck:** copy a block in `blender/styles.py` and change the measurements, run `python3 blender/check_fit.py <name>` to see whether the hood clears the engine, build and pack it, then add an entry in `src/data/fleet.ts`.

**Swap in a bought model:** export it as GLB with the same object names. A maker's CAD or marketplace model needs its own licence.

## Progress and users

Progress, name and exam results stay in each person's browser. The only thing sent out is a VIN, to the US government service NHTSA, and only when someone presses the lookup button. It is not saved. A manager cannot see results from here. A shared database with logins would be the next step for tracking a team.

See `docs/` for accuracy, licences and test results.
