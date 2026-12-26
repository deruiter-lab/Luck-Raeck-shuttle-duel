/* Lucy leest de tekst voor (lucy.mp3). Ze begint vanzelf; houdt de browser dat tegen, dan bij de eerste aanraking of toets.
   MOND = hoe ver haar mond opengaat, 20 cijfers per seconde (0 dicht, 9 open). */
(() => {
  const MOND = '0996421000000034078855222221000000000000000029999839833563196175312201110122100010000000000000000006773089215951314832335134311520444420011100000000000324700134112896215510000057621322233098521121320223122100112110000000000005999964325657144133331000455887544312398311100000000899514333311753111000000000046772299684601873211100000165969602412979878753000443019931424023222200004642741323693299901764321000000000345557046441622563905433675418532210000000000005314899977222353542110000361424221000';
  const knop = document.getElementById('luister'), tekst = knop.querySelector('span'), geluid = new Audio('lucy.mp3?v=2');
  geluid.preload = 'auto';
  let aan = false, begonnen = false;
  const zet = nu => {
    aan = nu; if (nu) begonnen = true;
    knop.classList.toggle('aan', nu); knop.classList.toggle('weer', !nu && begonnen);
    tekst.textContent = nu ? 'Stop' : begonnen ? 'Nog een keer' : 'Luister naar Lucy';
  };
  const stop = () => { geluid.pause(); geluid.currentTime = 0; zet(false); };
  const lees = () => geluid.play().then(() => zet(true)).catch(() => { if (aan) zet(false); });
  knop.addEventListener('click', () => aan ? stop() : lees());
  /* elke aanraking of toets telt; welke daarvan geluid mag starten verschilt per browser, dus proberen we ze allemaal */
  const eerste = e => { if (!begonnen && !(e.target.closest && e.target.closest('a,button'))) lees(); };
  for (const soort of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(soort, eerste, { passive: true });
  geluid.addEventListener('ended', () => zet(false));
  geluid.addEventListener('error', () => { if (aan) zet(false); });
  const vanzelf = () => { if (!document.hidden && !begonnen) lees(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (aan) stop(); } else vanzelf(); });
  vanzelf();
  window.lucyStem = () => aan && !geluid.paused ? (+MOND[Math.floor(geluid.currentTime * 20)] || 0) / 9 : 0;
})();
