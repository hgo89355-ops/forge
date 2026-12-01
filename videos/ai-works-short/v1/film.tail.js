  const svg = document.getElementById('s');
  window.renderAt = function (t) {
    const sh = SHOTS.find((x) => t >= x[1] && t < x[2]) || SHOTS[SHOTS.length - 1];
    const Sx = scene(sh[0], t);
    let o = view(Sx.world, Sx.cam, W, HH, Sx.bg) + lighting(Sx.lights, Sx.cam, W, HH, Sx.dark, '#03050D') + (Sx.over || '');
    if (!(window.FILM_NOCAP && t >= window.FILM_NOCAP)) o += captions(t);
    svg.innerHTML = o;
  };
})();
