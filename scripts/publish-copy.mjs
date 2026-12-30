// Turns dist-hosted/ into a copy for hosts that refuse binary model files: every models/*.glb becomes models/*.glb.json (a base64 string).
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const dir = process.argv[2] ?? 'dist-hosted';
for (const f of readdirSync(dir + '/models')) if (f.endsWith('.glb')) { writeFileSync(`${dir}/models/${f}.json`, JSON.stringify(readFileSync(`${dir}/models/${f}`).toString('base64'))); rmSync(`${dir}/models/${f}`); }
console.log(readdirSync(dir + '/models'));
