import type { ExamResult } from './store';

/** One-page PDF with the certificate drawn as an image, so that Cyrillic names print correctly without font files. */
export async function certificatePdf(name: string, exam: ExamResult, parts: number, total: number, hours: string): Promise<Blob> {
  await document.fonts?.ready; const W = 2000, H = 1414, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!, F = '"Sofia Sans Semi Condensed Variable", Arial, sans-serif', B = '"Golos Text Variable", Arial, sans-serif';
  g.fillStyle = '#f6f5f1'; g.fillRect(0, 0, W, H); g.fillStyle = '#1c1f24'; g.fillRect(0, 0, 250, H); g.fillStyle = '#ff9147'; g.fillRect(250, 0, 12, H); g.save(); g.translate(160, H - 120); g.rotate(-Math.PI / 2); g.fillStyle = '#f1f3f5'; g.font = `760 104px ${F}`; g.fillText('FNF Global', 0, 0); g.restore();
  const x = 380; g.fillStyle = '#1c1f24'; g.font = `700 92px ${F}`; g.fillText('Certificate of completion', x, 250); g.font = `400 36px ${B}`; g.fillStyle = '#5b636c'; g.fillText('Fleet Training Simulator · internal training', x, 312);
  g.fillText('Awarded to', x, 470); g.fillStyle = '#1c1f24'; let size = 100; do { g.font = `650 ${size}px ${F}`; size -= 4; } while (g.measureText(name).width > W - x - 110 && size > 40); g.fillText(name, x, 580); g.fillStyle = '#c9c6bd'; g.fillRect(x, 616, W - x - 110, 3);
  g.fillStyle = '#1c1f24'; g.font = `400 38px ${B}`; g.fillText('for passing the final exam on truck components, driver calls and safety.', x, 700);
  const col = (k: number, big: string, small: string) => { const q = x + k * 385; g.fillStyle = '#1c1f24'; g.font = `700 84px ${F}`; g.fillText(big, q, 880); g.fillStyle = '#5b636c'; g.font = `400 32px ${B}`; g.fillText(small, q, 930); };
  col(0, `${Math.round(exam.score * 100)}%`, 'exam score'); col(1, 'All', 'safety questions right'); col(2, `${parts}/${total}`, 'parts learned'); col(3, hours, 'training time');
  g.fillStyle = '#5b636c'; g.font = `400 32px ${B}`; g.fillText(`Date: ${new Date(exam.at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, x, 1090); g.fillStyle = '#c9c6bd'; g.fillRect(1280, 1100, 600, 3); g.fillStyle = '#5b636c'; g.fillText('Manager signature', 1280, 1146);
  g.font = `400 27px ${B}`; g.fillText('Internal record. Not a mechanic licence and not a DOT or FMCSA qualification.', x, 1320);
  const jpg = Uint8Array.from(atob(c.toDataURL('image/jpeg', 0.92).split(',')[1]), (q) => q.charCodeAt(0)), enc = new TextEncoder(), out: Uint8Array[] = [], off: number[] = []; let n = 0; const w = (s: string | Uint8Array) => { const b = typeof s === 'string' ? enc.encode(s) : s; out.push(b); n += b.length; }, obj = (s: string) => { off.push(n); w(s); };
  w('%PDF-1.4\n'); obj('1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n'); obj('2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n'); obj('3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 842 595]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>endobj\n');
  obj(`4 0 obj<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`); w(jpg); w('\nendstream endobj\n'); const s = 'q 842 0 0 595 0 0 cm /I Do Q'; obj(`5 0 obj<</Length ${s.length}>>stream\n${s}\nendstream endobj\n`);
  const x0 = n; w(`xref\n0 6\n0000000000 65535 f \n${off.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${x0}\n%%EOF`); return new Blob(out as BlobPart[], { type: 'application/pdf' });
}

/** Inside Claude the page asks the viewer first; on a normal site it is an ordinary download. */
export async function saveFile(filename: string, data: Blob): Promise<boolean> {
  if (window.claude?.use) { const d = (await window.claude.use('downloads')) as { save(x: { filename: string; data: Blob }): Promise<unknown> } | null; if (!d) return false; await d.save({ filename, data }); return true; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
}
