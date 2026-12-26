/* Lucy vertelt: knop met de opname lucy.mp3. MOND = hoe ver haar mond opengaat, 20 cijfers per seconde (0 dicht, 9 open). */
(() => {
  const MOND = '099344301000000000000494696926768941992431000000000477565881634025564232000015337104876300031008999021000000000191299955332320000473998097112099120201331000000009814990911865456618430971797721178530000000382097009935554406789875998310998916740432444790474212222211110000000084983185021149520010001307963578122124200046479882588224340265322210000000000844984267143452773223266519542113112842100';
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
