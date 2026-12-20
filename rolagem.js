/* Um relógio só para a página: suaviza a roda do mouse, leva os links até a seção certa
   e conta a cada cena quanto dela já passou. Parado, ele dorme. */
(() => {
  const raiz = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const viva = raiz.classList.contains("viva");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
  const fase = (t, a, b) => clamp((t - a) / (b - a)), suave = k => k * k * (3 - 2 * k);

  /* ---------- a cena da légua: o nome se põe atrás do morro e a pessoa anda pela paisagem ---------- */
  const chegada = $(".chegada"), palco = $(".palco"), lado = $(".lado"), frase = $(".lado p span"), campo = $(".vista"), morro = $(".morro");
  const conta = $(".conta"), numero = $(".numero"), rodas = $$(".numero i"), legua = $(".legua"), marco = $("#pousada");
  if (!viva) { marco.removeAttribute("id"); legua.id = "pousada"; }   // sem a cena, o link para no próprio texto
  const ALTO = .6664, FAIXA = .41962, CORTE = .21875;          // proporção da foto, onde começa o morro e o recorte da abertura
  let y = 0, vh = 1, max = 0, curso = 1, fora = 0, cena, fs = 0, emPe = false, tras = -1;

  function medeCena() {
    const L = palco.clientWidth, H = palco.offsetHeight, larg = Math.max(L * 1.16, H / ALTO), sobra = larg - L - 2;
    emPe = lado.offsetWidth > L * .9; curso = chegada.offsetHeight - H; fora = H - legua.offsetTop;
    cena = { larg, queda: H * .62, desce: -(larg * ALTO - H) * .3,          // o olhar corre de lado: de um ponto da paisagem até o outro
      de: emPe ? -(CORTE * larg + .36 * ((1 - CORTE) * larg - L)) : -sobra, ate: emPe ? -sobra : 0 };
    const base = cena.desce + larg * ALTO * .457;                        // o pé do número fica atrás da copa das araucárias
    fs = Math.min(L * (emPe ? .236 : .235), (base - 104) / .72);
    campo.style.width = morro.style.width = larg + "px";
    numero.style.fontSize = fs + "px"; numero.style.top = base - fs * .8585 + "px";
  }
  function passaCena() {
    const p = clamp(y / curso); if (p === tras) return; tras = p;
    const abre = suave(fase(p, 0, .3)), x = mix(cena.de, cena.ate, suave(fase(p, .04, .86))), t = cena.desce * abre;
    campo.style.transform = `translate(${x}px, ${t}px)`;
    morro.style.transform = `translate(${x}px, ${t + FAIXA * ALTO * cena.larg}px)`;
    lado.style.transform = abre ? `translateY(${abre * cena.queda}px)` : ""; lado.style.opacity = abre ? 1 - fase(abre, .5, .95) : "";
    frase.style.opacity = abre ? 1 - fase(abre, 0, .13) : "";              // some antes de chegar nas copas; só o nome passa atrás delas
    lado.style.visibility = abre === 1 ? "hidden" : "";
    const nasce = suave(fase(p, .22, .46)), anda = fase(p, .34, .8);
    cem = Math.round(66 * (1 - (1 - anda) ** 1.5));
    conta.style.transform = `translateY(${(1 - nasce) * fs * .85}px)`; conta.style.opacity = fase(p, .22, .3);
    const sobe = suave(fase(p, .7, .9)); legua.style.transform = `translateY(${(1 - sobe) * fora}px)`;
    legua.classList.toggle("chegou", sobe > .35);
  }

  /* as rodas do número perseguem a centena inteira: parou de rolar, nenhum algarismo fica pela metade */
  let cem = 0, visto = 0, posta = -1;
  function gira(dt) {
    visto += (cem - visto) * (1 - Math.exp(-dt * 11)); if (Math.abs(cem - visto) < .004) visto = cem;
    if (visto !== posta) {
      posta = visto; const mil = Math.floor(visto / 10), c = visto - mil * 10;
      rodas[0].style.transform = `translateY(${-(mil + fase(c, 9, 10))}em)`; rodas[1].style.transform = `translateY(${-c}em)`;
    }
    return visto !== cem;
  }

  /* ---------- as fotos das outras seções se abrem do mesmo jeito, e os títulos sobem ---------- */
  const veus = $$(".veu").map(el => ({ el, foto: el.parentElement })), correm = $$("[data-corre]").map(el => ({ el, quadro: el.parentElement })), titulos = $$(".sobe:not(.legua .sobe)").map(el => ({ el }));
  const links = $$(".menu a"), alvos = links.map(a => $(a.hash));
  const topoDe = el => {                                       // dentro de uma cena presa, vale o lugar da seção
    const p = el.closest(".preso"), r = el.getBoundingClientRect().top;
    return p ? topoDe(p.parentElement) + r - p.getBoundingClientRect().top : r + scrollY;
  };
  function mede() {
    vh = innerHeight; y = scrollY; max = raiz.scrollHeight - vh;
    if (viva) { medeCena(); veus.forEach(v => { v.topo = topoDe(v.foto); v.antes = -1; }); correm.forEach(c => { c.topo = topoDe(c.quadro); c.alto = c.quadro.offsetHeight; }); titulos.forEach(t => { t.topo = topoDe(t.el); }); }
    tras = -1; passa();
  }
  let aqui = -1;
  function passa() {
    if (viva) {
      passaCena();
      for (const v of veus) {
        const k = suave(fase(y + vh - v.topo, vh * (emPe ? .1 : .25), vh * (emPe ? .6 : .96))); if (k === v.antes) continue; v.antes = k;
        const deitado = !emPe || v.el.classList.contains("meia");
        v.el.style.transform = `translate${deitado ? "X" : "Y"}(${k * (deitado && v.el.dataset.para === "tras" ? -101 : 101)}%)`;
      }
      for (const c of correm) {                                  // a foto anda um pouco menos que a página
        const k = clamp((y + vh - c.topo) / (vh + c.alto)); if (k !== c.antes) c.el.style.transform = `translateY(${-(c.antes = k) * 13.7}%)`;
      }
      for (const t of titulos) if (!t.foi && y + vh * .86 > t.topo) { t.foi = true; t.el.classList.add("chegou"); }
    }
    let i = 0; alvos.forEach((a, n) => { if (a && topos(a) <= y + vh * .4) i = n; });
    if (i !== aqui) { aqui = i; links.forEach((a, n) => n === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); }
  }
  let guardado = new Map(); const topos = a => { let t = guardado.get(a); if (t === undefined) guardado.set(a, t = topoDe(a)); return t; };

  /* ---------- parada nos quartos ----------
     Na primeira vez que a pessoa chega descendo, a tela segura até a foto carregar e abrir: 1 s, ou no máximo 2,2 s
     em internet lenta. Links do menu passam direto, e depois disso a seção nunca mais segura. */
  const quartos = $(".quartos"), SEGURA = 1000, LIMITE = 2200, DESCE = ["ArrowDown", "PageDown", " "];
  let parou = 0, passou = !viva, modo = "", yAntes = 0, resto = 0, ultimo = 0, quando = 0;
  const folga = () => quartos.offsetHeight - quartos.firstElementChild.offsetHeight;   // quanto a seção fica presa
  const pronta = () => { const f = $(".galeria.ativa").firstElementChild; return f.complete && f.naturalWidth > 0; };
  const barra = e => { if (e.cancelable) e.preventDefault(); };
  function solta() {
    parou = 0; passou = true; resto = performance.now() + 500;
    raiz.style.overflow = ""; removeEventListener("touchmove", barra);
  }
  function vigia() {
    if (passou) return;
    const topo = topos(quartos), agora = performance.now();
    if (parou) {
      if (y > topo + folga()) { larga(); scrollTo({ top: topo + folga() * .5, behavior: "instant" }); }
      if (agora - parou > LIMITE || agora - parou > SEGURA && pronta()) solta();
    } else if (!voo && modo && yAntes < topo && y >= topo && y - yAntes < vh) {   // salto grande (busca, End, barra) não é chegada
      parou = agora;
      if (modo === "dedo") { raiz.style.overflow = "hidden"; addEventListener("touchmove", barra, { passive: false }); }
    }
    yAntes = y;
  }

  /* ---------- rolagem ---------- */
  const MOLA = 8; let rolY = 0, veloc = 0, alvo = 0, posto = 0, desliza = false, voo = null, id = 0, antes = 0;
  const larga = () => { voo = null; desliza = false; veloc = 0; };
  const poe = () => { posto = rolY; scrollTo({ top: rolY, behavior: "instant" }); };
  function quadro(agora) {
    id = 0; const dt = Math.min(.05, antes ? (agora - antes) / 1000 : 1 / 60); antes = agora;
    if (voo) {
      voo.t0 ??= agora; const k = Math.min(1, (agora - voo.t0) / voo.dura), e = k ** 3 * (k * (k * 6 - 15) + 10), a = rolY;
      rolY = mix(voo.de, voo.ate, e); veloc = (rolY - a) / dt; poe(); if (k === 1) { if (voo.ate === Math.min(max, topos(quartos))) passou = true; larga(); }
    } else if (desliza && Math.abs(scrollY - posto) < 4) {     // mola sem balanço: arranca, acompanha e pousa devagar
      const falta = rolY - alvo, q = (veloc + MOLA * falta) * dt, solta = Math.exp(-MOLA * dt);
      rolY = alvo + (falta + q) * solta; veloc = (veloc - MOLA * q) * solta;
      if (Math.abs(alvo - rolY) < .3 && Math.abs(veloc) < 6) { rolY = alvo; larga(); }
      poe();
    } else larga();                                             // barra, teclado ou dedo: manda quem rolou
    y = scrollY; passa(); vigia(); const girando = viva && gira(dt);
    if (voo || desliza || girando || parou) acorda(); else antes = 0;
  }
  const acorda = () => { id ||= requestAnimationFrame(quadro); };
  function voa(el) {
    const de = scrollY, ate = clamp(topoDe(el), 0, max); larga();
    if (!viva) scrollTo({ top: ate, behavior: "instant" });
    else if (Math.abs(ate - de) > 1) { rolY = de; voo = { de, ate, dura: clamp(900 + Math.abs(ate - de) * .2, 1100, 2400) }; acorda(); }
    el.tabIndex = -1; el.focus({ preventScroll: true });
  }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const el = $(a.hash); if (el) { e.preventDefault(); voa(el); }
  });
  if (viva) {
    addEventListener("wheel", e => {
      if (raiz.classList.contains("carregando")) return e.preventDefault();
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const m = e.target.closest?.(".menu"); if (m && m.scrollHeight > m.clientHeight) return;
      e.preventDefault(); modo = "roda";
      const agora = performance.now(), forca = Math.abs(e.deltaY), embalo = agora < resto && agora - quando < 120 && forca <= ultimo * 1.2 && !(forca === ultimo && forca > 50);
      ultimo = forca; quando = agora;
      if (parou || embalo) return;                              // o embalo do mesmo gesto não atravessa a seção
      if (voo || !desliza) { voo = null; rolY = posto = scrollY; alvo = rolY + veloc / MOLA; }
      alvo = clamp(alvo + e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? vh * .9 : 1), 0, max); desliza = true;
      if (!passou && scrollY < topos(quartos)) alvo = Math.min(alvo, topos(quartos) + folga() * .25);   // pousa na seção, não depois dela
      acorda();
    }, { passive: false });
    addEventListener("touchstart", () => { modo = "dedo"; larga(); }, { passive: true });
    addEventListener("mousedown", () => { modo = ""; });         // arrastar a barra lateral não segura
    addEventListener("keydown", e => {
      const desce = DESCE.includes(e.key) && !e.metaKey && !e.ctrlKey && !e.shiftKey;
      if (parou && desce && !e.target.closest("button, a, summary, input, select")) return e.preventDefault();
      if (parou && !desce) solta();                              // End, Home ou Tab: a pessoa sabe aonde quer ir
      modo = desce ? "tecla" : "";
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Tab"].includes(e.key)) larga();
    });
  }
  addEventListener("scroll", () => { if (!voo && !desliza) acorda(); }, { passive: true });
  let largura = 0; const refaz = () => { guardado = new Map(); mede(); };
  new ResizeObserver(refaz).observe(document.body); addEventListener("resize", () => { if (innerWidth !== largura) { largura = innerWidth; refaz(); } else { vh = innerHeight; max = raiz.scrollHeight - vh; } });
  document.fonts.ready.then(refaz);
})();
