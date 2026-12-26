/* Lucy op de teaserpagina. Zolang ze niet geladen is (of niet kan), blijft het plaatje lucky.webp staan. */
import { Lucky } from './lucky.js';
import { omgeving } from './hal.js';
const vak = document.getElementById('lucky'), foto = vak.querySelector('img');
const rustig = matchMedia('(prefers-reduced-motion: reduce)');
async function start() {
  try { await document.fonts.load('400 172px "Lilita One"', 'Lucy'); } catch (e) { }
  const doek = document.createElement('canvas'); doek.setAttribute('aria-hidden', 'true');
  const L = new Lucky(doek, omgeving);
  L.zet('racket');
  const maat = () => { const r = vak.getBoundingClientRect(); L.maat(Math.round(r.width), Math.round(r.height)); };
  maat(); let vorig = 0, stop = false;
  doek.addEventListener('webglcontextlost', () => { stop = true; doek.remove(); foto.style.visibility = ''; });
  addEventListener('resize', maat);
  const beeld = nu => { if (stop) return; const dt = vorig ? (nu - vorig) / 1000 : 0, hard = window.lucyStem ? window.lucyStem() : 0; /* mond beweegt mee met de opname */
    L.praat = hard > 0 ? L.praat + (hard - L.praat) * Math.min(1, dt * 26) : L.praat * Math.max(0, 1 - dt * 14); if (L.praat < .02) L.praat = 0;
    L.teken(dt); vorig = nu; if (!doek.isConnected) { vak.append(doek); foto.style.visibility = 'hidden'; } requestAnimationFrame(beeld); };
  requestAnimationFrame(beeld);
}
if (!rustig.matches) start().catch(() => { });
