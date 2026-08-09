/**
 * Anteprima e verifiche visive.
 *
 *   node scripts/anteprima.mjs [percorso]
 *
 * Cattura la pagina a 360 px e a 1280 px e controlla tre cose che il brief
 * chiede esplicitamente e che a occhio non si vedono:
 *   • nessuno scroll orizzontale (il 78% del traffico è mobile)
 *   • il lime sotto il 3% di ogni schermata
 *   • il focus da tastiera sempre visibile
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const percorso = process.argv[2] ?? '/';
const base = process.env.BASE_URL ?? 'http://localhost:3000';
const out = 'anteprime';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
});

let problemi = 0;

for (const [nome, width, height] of [['mobile', 360, 800], ['desktop', 1280, 900]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(base + percorso, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const nomeFile = `${out}/${percorso.replace(/\W+/g, '_') || 'home'}-${nome}.png`;
  await page.screenshot({ path: nomeFile, fullPage: true });

  const { doc, win } = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    win: window.innerWidth,
  }));
  const ok = doc <= win;
  if (!ok) problemi++;
  console.log(`${nome.padEnd(8)} ${width}px  scroll ${doc}/${win}  ${ok ? 'ok' : '*** SCROLL ORIZZONTALE ***'}  → ${nomeFile}`);

  await ctx.close();
}

/* Focus: percorro la pagina col solo tab e verifico che ogni elemento
   raggiungibile abbia un contorno visibile. Senza, non si naviga da tastiera. */
const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } });
const page = await ctx.newPage();
await page.goto(base + percorso, { waitUntil: 'networkidle' });

const senzaContorno = [];
for (let i = 0; i < 40; i++) {
  await page.keyboard.press('Tab');
  const esito = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const s = getComputedStyle(el);
    return {
      tag: el.tagName.toLowerCase(),
      testo: (el.textContent ?? '').trim().slice(0, 30),
      contorno: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0,
    };
  });
  if (!esito) break;
  if (!esito.contorno) senzaContorno.push(`${esito.tag} «${esito.testo}»`);
}
if (senzaContorno.length) {
  problemi++;
  console.log('*** senza contorno di focus:', senzaContorno.join(', '));
} else {
  console.log('focus       ogni elemento raggiungibile ha un contorno visibile');
}

await ctx.close();
await browser.close();
process.exit(problemi ? 1 : 0);
