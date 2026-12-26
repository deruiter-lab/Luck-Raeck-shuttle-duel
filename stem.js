/* Lucy vertelt: knop met de opname lucy.mp3. MOND = hoe ver haar mond opengaat, 20 cijfers per seconde (0 dicht, 9 open). */
(() => {
  const MOND = '09996410000000040177763224410000000000299996897156339528742321210144200100000000000000007860195117704326432341433035115444013641000000000031640114211875114310000000675035312450596312313212423420011320000000000069999533576729414452000001669987632325974110003799124434215852221000003799149977340488523210000585938702323744322235109640336122230244259112474233510697543100000295293066516326779204316778365423100002513899961124553110000093635321000';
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
