/* Lucy leest de tekst voor (lucy.mp3). Ze begint vanzelf; houdt de browser dat tegen, dan bij de eerste aanraking of toets.
   MOND = hoe ver haar mond opengaat, 20 cijfers per seconde (0 dicht, 9 open). */
(() => {
  const MOND = '0995310000240978962222100000000000003969974861445359224311111101121100100000000000000000397701841158423136223451324204311322310125421000000000000451950113641189412111566114332341395402332310222232101123200000000000119999644334674264134530154667534523335420200000000689614345516753121000000026771499773305772211000000424627602411957654342000002371186113441222341000024436921335722362024322110000000003345570296426237793343146542864332000000000023127999721133231010000026152321100';
  const knop = document.getElementById('luister'), tekst = knop.querySelector('span'), geluid = new Audio('lucy.mp3?v=3');
  geluid.preload = 'auto';
  let aan = false, begonnen = false;
  const zet = nu => {
    aan = nu; if (nu) begonnen = true;
    knop.classList.toggle('aan', nu); knop.classList.toggle('weer', !nu && begonnen);
    tekst.textContent = nu ? 'Stop' : begonnen ? 'Nog een keer' : 'Luister naar Lucy';
  };
  const stop = () => { geluid.pause(); geluid.currentTime = 0; zet(false); };
  const lees = () => geluid.play().then(() => { if (document.querySelector('dialog[open]')) stop(); else zet(true); }).catch(() => { if (aan) zet(false); });
  knop.addEventListener('click', () => aan ? stop() : lees());
  /* elke aanraking of toets telt; welke daarvan geluid mag starten verschilt per browser, dus proberen we ze allemaal */
  const eerste = e => { if (!begonnen && !(e.target.closest && e.target.closest('a,button'))) lees(); };
  for (const soort of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(soort, eerste, { passive: true });
  geluid.addEventListener('ended', () => zet(false));
  geluid.addEventListener('error', () => { if (aan) zet(false); });
  const vanzelf = () => { if (!document.hidden && !begonnen) lees(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (aan) stop(); } else vanzelf(); });
  vanzelf();
  /* voor de video: Lucy stopt met voorlezen en begint daarna niet meer vanzelf */
  window.lucyStil = () => { if (aan) stop(); else { geluid.pause(); geluid.currentTime = 0; } begonnen = true; };
  window.lucyStem = () => aan && !geluid.paused ? (+MOND[Math.floor(geluid.currentTime * 20)] || 0) / 9 : 0;
})();
