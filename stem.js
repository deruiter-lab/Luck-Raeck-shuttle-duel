/* Lucy vertelt: knop met de opname lucy.mp3. MOND = hoe ver haar mond opengaat, 20 cijfers per seconde (0 dicht, 9 open). */
(() => {
  const MOND = '099764000000000000000000003405779953231000000000000000001512689941213253201000000142265126117530340133451423036313344511242012210110000000000002357545242621261484432231213711321111100000000066503573233346513303214300198546623412321122000000000003404723510765554331321221110000003267323431222210000034487133474223420243211000000385149534261313025553412421555332100355321002456432210000000000006401646802123331032103210000000361435311000';
  const knop = document.getElementById('luister'), tekst = knop.querySelector('span'), geluid = new Audio('lucy.mp3?v=1');
  geluid.preload = 'none';
  let aan = false;
  const zet = nu => { aan = nu; knop.classList.toggle('aan', nu); tekst.textContent = nu ? 'Stop' : 'Luister naar Lucy'; };
  const stop = () => { geluid.pause(); geluid.currentTime = 0; zet(false); };
  knop.addEventListener('click', () => { if (aan) return stop(); zet(true); geluid.play().catch(() => zet(false)); });
  geluid.addEventListener('ended', () => zet(false));
  geluid.addEventListener('error', () => zet(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden && aan) stop(); });
  window.lucyStem = () => aan && !geluid.paused ? (+MOND[Math.floor(geluid.currentTime * 20)] || 0) / 9 : 0;
})();
