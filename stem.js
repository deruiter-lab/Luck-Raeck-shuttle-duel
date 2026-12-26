/* Lucy leest de tekst voor (lucy.mp3). Ze begint vanzelf; houdt de browser dat tegen, dan bij de eerste tik op de pagina.
   MOND = hoe ver haar mond opengaat, 20 cijfers per seconde (0 dicht, 9 open). */
(() => {
  const MOND = '09996410000000040177763224410000000000299996897156339528742321210144200100000000000000007860195117704326432341433035115444013641000000000031640114211875114310000000675035312450596312313212423420011320000000000069999533576729414452000001669987632325974110003799124434215852221000003799149977340488523210000585938702323744322235109640336122230244259112474233510697543100000295293066516326779204316778365423100002513899961124553110000093635321000';
  const knop = document.getElementById('luister'), tekst = knop.querySelector('span'), geluid = new Audio('lucy.mp3?v=1');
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
  /* op main en niet op document: Safari op de iPhone geeft een tik op gewone tekst anders niet door */
  document.querySelector('main').addEventListener('click', e => { if (!begonnen && !e.target.closest('a,button')) lees(); });
  geluid.addEventListener('ended', () => zet(false));
  geluid.addEventListener('error', () => { if (aan) zet(false); });
  const vanzelf = () => { if (!document.hidden && !begonnen) lees(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (aan) stop(); } else vanzelf(); });
  vanzelf();
  window.lucyStem = () => aan && !geluid.paused ? (+MOND[Math.floor(geluid.currentTime * 20)] || 0) / 9 : 0;
})();
