// Reformas y Pinturas Bena · interacción (sin librerías)
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cabecera y botón flotante
  const cab = $('[data-cab]'), flota = $('.flota'), portada = $('.portada'), contacto = $('#contacto');
  const alScroll = () => {
    const y = scrollY;
    cab.classList.toggle('llena', y > 30);
    if (flota) flota.classList.toggle('ver', y > portada.offsetHeight * 0.8 && contacto.getBoundingClientRect().top > innerHeight * 0.7);
  };
  addEventListener('scroll', alScroll, { passive: true }); alScroll();

  // La tarjeta de la portada se inclina con el ratón
  const tilt = $('[data-tilt]');
  if (tilt && !reduce && matchMedia('(hover: hover) and (min-width: 1000px)').matches) {
    portada.addEventListener('pointermove', (e) => {
      const r = tilt.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      tilt.style.setProperty('--ry', (dx * 16).toFixed(2) + 'deg'); tilt.style.setProperty('--rx', (-dy * 12).toFixed(2) + 'deg');
    });
    portada.addEventListener('pointerleave', () => { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); });
  }

  // La grieta: el paso que está en el centro de la pantalla manda en la escena
  const grieta = $('[data-grieta]');
  if (grieta) {
    const pasos = $$('.grieta-pasos li', grieta);
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) {
        pasos.forEach((li) => li.classList.toggle('activo', li === e.target));
        grieta.dataset.paso = e.target.dataset.paso;
      }
    }, { rootMargin: matchMedia('(max-width: 899px)').matches ? '-62% 0px -24% 0px' : '-45% 0px -45% 0px' });
    pasos.forEach((li) => io.observe(li));
    pasos[0].classList.add('activo');
  }

  // Obras: filtros y tiras por año
  const chips = $$('.filtros .chip');
  const anios = $$('.anio');
  const actualizaFlechas = (tira) => {
    const a = tira.closest('.anio'); const [i, d] = $$('[data-mueve]', a);
    i.disabled = tira.scrollLeft < 8; d.disabled = tira.scrollLeft + tira.clientWidth > tira.scrollWidth - 8;
  };
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.setAttribute('aria-pressed', x === c));
    const f = c.dataset.f;
    for (const a of anios) {
      let n = 0;
      for (const o of $$('.obra', a)) { const ok = f === 'todas' || o.dataset.cat === f; o.hidden = !ok; if (ok) n++; }
      a.hidden = !n; $('[data-c]', a).textContent = `${n} ${n === 1 ? 'obra' : 'obras'}`;
      const t = $('.tira', a); t.scrollLeft = 0; actualizaFlechas(t);
    }
  }));
  for (const a of anios) {
    const t = $('.tira', a);
    $$('[data-mueve]', a).forEach((b) => b.addEventListener('click', () => t.scrollBy({ left: +b.dataset.mueve * t.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' })));
    t.addEventListener('scroll', () => actualizaFlechas(t), { passive: true });
    actualizaFlechas(t);
  }
  addEventListener('resize', () => $$('.tira').forEach(actualizaFlechas));

  // Visor de obra
  const visor = $('[data-visor]'); const OB = Object.fromEntries((window.OBRAS || []).map((o) => [o.c, o]));
  let obra = null, idx = 0, volver = null;
  const set = (f, id, w) => f.map((a) => `img/${id}-${a}.webp ${Math.min(a, w)}w`).join(', ');
  const pinta = () => {
    const [id, w, h, f, c, v] = obra.i[idx];
    const esc = $('[data-escena]', visor);
    if (v) esc.innerHTML = `<video src="${v}" poster="img/${id}-${f[f.length - 1]}.webp" controls playsinline width="${w}" height="${h}" style="background:${c}"></video>`;
    else esc.innerHTML = `<img src="img/${id}-${f[Math.min(1, f.length - 1)]}.webp" srcset="${set(f, id, w)}" sizes="(min-width: 860px) calc(100vw - 420px), 100vw" width="${w}" height="${h}" alt="${obra.t}, foto ${idx + 1} de ${obra.i.length}" style="background:${c}">`;
    $('[data-n]', visor).textContent = `${idx + 1} / ${obra.i.length}`;
    $$('[data-minis] button', visor).forEach((b, k) => b.setAttribute('aria-current', k === idx));
    const uno = obra.i.length < 2; $$('[data-v]', visor).forEach((b) => { b.hidden = uno; });
    const act = $('[data-minis] button[aria-current="true"]', visor); if (act) act.scrollIntoView({ block: 'nearest' });
  };
  const abre = (code, desde) => {
    obra = OB[code]; idx = 0; volver = desde;
    $('[data-cat]', visor).textContent = obra.k; $('[data-tit]', visor).textContent = obra.t; $('[data-fecha]', visor).textContent = `Publicada en ${obra.fe} · ${obra.i.length} ${obra.i.length === 1 ? 'foto' : 'fotos'}`;
    const p = $('[data-pasos]', visor);
    p.innerHTML = obra.p ? `<p class="visor-pasos-t">Lo que se hizo</p><ol class="visor-pasos">${obra.p.map((x) => `<li>${x}</li>`).join('')}</ol>` : obra.fr ? `<p class="visor-frase">«${obra.fr}»</p>` : '';
    $('[data-minis]', visor).innerHTML = obra.i.map(([id, , , f, c, v], k) => `<button type="button" class="${v ? 'es-video' : ''}" data-k="${k}" aria-label="Foto ${k + 1}"><img src="img/${id}-${f[0]}.webp" alt="" loading="lazy" style="background:${c}"></button>`).join('');
    $('[data-ig]', visor).href = `https://www.instagram.com/p/${code}/`;
    pinta(); visor.showModal(); document.documentElement.style.overflow = 'hidden';
  };
  const cierra = () => { visor.close(); };
  visor.addEventListener('close', () => { document.documentElement.style.overflow = ''; const v = $('video', visor); if (v) v.pause(); if (volver) volver.focus(); });
  const mueve = (n) => { idx = (idx + n + obra.i.length) % obra.i.length; pinta(); };
  $$('[data-v]', visor).forEach((b) => b.addEventListener('click', () => mueve(+b.dataset.v)));
  $('[data-cerrar]', visor).addEventListener('click', cierra);
  $('[data-minis]', visor).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { idx = +b.dataset.k; pinta(); } });
  visor.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') mueve(1); if (e.key === 'ArrowLeft') mueve(-1); });
  let x0 = null;
  $('.visor-foto', visor).addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
  $('.visor-foto', visor).addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 45) mueve(e.clientX < x0 ? 1 : -1); x0 = null; });
  $$('[data-obra]').forEach((b) => b.addEventListener('click', () => abre(b.dataset.obra, b)));

  // Antes y después
  $$('.ad-tabs [data-par]').forEach((t) => t.addEventListener('click', () => {
    $$('.ad-tabs [data-par]').forEach((x) => x.setAttribute('aria-selected', x === t));
    $$('[data-par-panel]').forEach((p) => { p.hidden = p.dataset.parPanel !== t.dataset.par; });
  }));
  $$('.ad-marco').forEach((m) => {
    const r = $('.ad-rango', m);
    r.addEventListener('input', () => m.style.setProperty('--corte', r.value + '%'));
  });

  // Pedido por WhatsApp
  const form = $('[data-pedido]');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const que = $$('input[name="que"]:checked', form).map((i) => i.value.toLowerCase());
    const donde = form.donde.value.trim();
    let t = 'Hola Santi, te escribo desde tu web.';
    if (que.length) t += ` Es para ${que.length > 1 ? que.slice(0, -1).join(', ') + ' y ' + que[que.length - 1] : que[0]}.`;
    if (donde) t += ` La obra es en ${donde}.`;
    t += ' Te mando unas fotos.';
    open(`https://wa.me/${window.WA}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
  });
})();
