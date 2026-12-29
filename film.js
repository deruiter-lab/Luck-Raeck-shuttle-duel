/* video van de Shuttle-school: opent over de hele pagina, laadt pas als iemand erop tikt */
(() => {
  const film = document.getElementById('film'), video = film.querySelector('video');
  document.getElementById('video').addEventListener('click', () => {
    if (window.lucyStil) window.lucyStil();
    film.showModal(); video.currentTime = 0; video.play().catch(() => {});
  });
  film.querySelector('button').addEventListener('click', () => film.close());
  film.addEventListener('close', () => video.pause());
  video.addEventListener('ended', () => film.close());
})();
