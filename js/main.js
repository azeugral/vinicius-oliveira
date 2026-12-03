(function () {
  var d = document, WA = '351911059988';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: painel de azulejo ---------- */
  var hero = d.getElementById('inicio');
  var OBRAS_H = [
    { n: 'p001s8', f: [.55, .34], z: 3.0, alt: 'Indígena de cocar num círculo vermelho tatuada no braço', a: ['Indígena de cocar', 'Old school colorido'], b: ['Braço', 'Traço forte e cor sólida'] },
    { n: 'p158s13', f: [.5, .38], z: 3.0, alt: 'Máscara hannya com dragão tatuada na perna', a: ['Hannya com dragão', 'Old school colorido'], b: ['Perna', 'Peça vertical'] },
    { n: 'p240s1', f: [.5, .58], z: 3.0, alt: 'Pantera e cobra com rosas tatuadas na coxa', a: ['Pantera e cobra', 'Old school colorido'], b: ['Coxa', 'Com rosas'] },
    { n: 'p225s1', f: [.38, .42], z: 3.0, alt: 'Mulher com cobra e flores tatuada no ombro', a: ['Dama com cobra', 'Old school colorido'], b: ['Ombro', 'Flores e serpente'] },
    { n: 'p049s1', f: [.5, .26], z: 2.8, alt: 'Farol com rosas tatuado na perna', a: ['Farol', 'Old school colorido'], b: ['Perna', 'Com rosas'] },
    { n: 'p158s9', f: [.28, .2], z: 3.0, alt: 'Cobra e punhal tatuados no antebraço', a: ['Cobra e punhal', 'Old school colorido'], b: ['Antebraço', 'Clássico tradicional'] },
    { n: 'p229s1', f: [.3, .5], z: 3.0, alt: 'Mulher de capacete num círculo vermelho tatuada no braço', a: ['Dama de capacete', 'Old school colorido'], b: ['Braço', 'Círculo vermelho'] },
    { n: 'p057s1', f: [.5, .38], z: 3.0, alt: 'Marinheira com leme tatuada no braço', a: ['Marinheira', 'Old school colorido'], b: ['Braço', 'Leme e corda'] }
  ];
  /* painel de azulejo: azulejos com duas faces; cada peça chega a cobalto, vira em onda do centro e coze até à cor.
     No celular: 4x5 azulejos e imagens menores (mesmo efeito, um quarto das camadas). */
  var leve = matchMedia('(max-width:900px),(pointer:coarse)').matches;
  var N = OBRAS_H.length, azul = d.getElementById('azul'), painel = d.getElementById('painel');
  var ficha = d.getElementById('ficha'), brilho = d.getElementById('brilho');
  var C = leve ? 4 : 8, L = leve ? 5 : 10, DA = leve ? 'img/azm/' : 'img/az/', DC = leve ? 'img/hm/' : 'img/h/';
  var mx = (C - 1) / 2, my = (L - 1) / 2, dmax = Math.sqrt(mx * mx + my * my), h = '';
  for (var y = 0; y < L; y++) for (var x = 0; x < C; x++) {
    var dd = Math.sqrt((x - mx) * (x - mx) + (y - my) * (y - my)) / dmax;
    h += '<i class="t" style="--x:' + x + ';--y:' + y + ';--d:' + (dd * .38).toFixed(3) + '"><b class="f"><u class="az"></u><u class="cor"></u></b><b class="v"><u class="az"></u><u class="cor"></u></b></i>';
  }
  azul.style.setProperty('--c', C); azul.style.setProperty('--l', L);
  azul.innerHTML = h;
  function url(dir, k) { return new URL(dir + OBRAS_H[k].n + '.webp', location.href).href; }
  var cache = {};
  function baixa(src) {
    if (!cache[src]) { var i = new Image(); i.decoding = 'async'; i.src = src; cache[src] = i.decode ? i.decode().catch(function () {}) : new Promise(function (r) { i.onload = i.onerror = r; }); }
    return cache[src];
  }
  function pronta(k) { return Promise.all([baixa(url(DA, k)), baixa(url(DC, k))]); }
  function poe(face, k) {
    azul.style.setProperty('--az' + face, 'url(' + url(DA, k) + ')');
    azul.style.setProperty('--cor' + face, 'url(' + url(DC, k) + ')');
  }
  function passa() { brilho.classList.remove('passa'); void brilho.offsetWidth; brilho.classList.add('passa'); }
  function fichaDe(k) {
    var o = OBRAS_H[k];
    ficha.classList.add('troca');
    setTimeout(function () { ficha.innerHTML = '<b>' + o.a[0] + '</b>Old school · ' + o.b[0]; ficha.classList.remove('troca'); }, 260);
    painel.setAttribute('aria-label', o.alt);
  }
  /* nome: letras acendem do centro para as pontas enquanto a faixa se desenrola */
  var letras = d.getElementById('letras'), txt = letras.textContent, meio = (txt.length - 1) / 2;
  letras.textContent = '';
  txt.split('').forEach(function (ch, i) {
    var s = d.createElementNS('http://www.w3.org/2000/svg', 'tspan'); s.setAttribute('class', 'l'); s.textContent = ch;
    s.style.transitionDelay = (0.6 + Math.abs(i - meio) * 0.035) + 's'; letras.appendChild(s);
  });
  poe('F', 0);
  var atual = 0, face = 'F', timer = 0, visivel = true;
  function proxima() {
    var k = (atual + 1) % N, nova = face === 'F' ? 'V' : 'F';
    hero.classList.add('ciclo');
    azul.classList.add('seco' + nova, 'cru' + nova);
    poe(nova, k);
    void azul.offsetWidth;
    azul.classList.remove('seco' + nova);
    azul.classList.toggle('virado', nova === 'V');
    fichaDe(k);
    setTimeout(function () { azul.classList.remove('cru' + nova); }, 620);
    setTimeout(passa, 1250);
    setTimeout(function () { pronta((k + 1) % N); }, 2000); /* a seguinte desce e decodifica com o painel parado */
    atual = k; face = nova;
  }
  /* só vira quando a peça seguinte já está decodificada: nada de azulejo vazio nem engasgo */
  function ciclo() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (!visivel || d.hidden) return ciclo();
      pronta((atual + 1) % N).then(function () { proxima(); ciclo(); });
    }, 5200);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; }).observe(hero);
  function comeca() {
    if (hero.classList.contains('pronto')) return;
    hero.classList.add('pronto');
    if (reduz) { azul.classList.remove('cruF'); return; }
    setTimeout(function () { pronta(0).then(function () { azul.classList.remove('cruF'); }); }, 560);
    setTimeout(passa, 1150);
    setTimeout(function () { pronta(1); }, 1900);
    ciclo();
  }
  /* entra quando a 1.ª peça a cobalto está pronta (no máximo 0,9 s de espera) */
  baixa(url(DA, 0)).then(function () { requestAnimationFrame(comeca); });
  baixa(url(DC, 0));
  setTimeout(comeca, 900);

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* fotos abaixo do hero só descem depois da entrada dele (1,6 s ou primeiro gesto): o celular fica livre para o painel */
  var solto = false;
  function solta() { d.querySelectorAll('.item:not(.sai) img[data-src],.fl img[data-src]').forEach(function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); }); }
  function libera() { if (solto) return; solto = true; solta(); }
  setTimeout(libera, 1600);
  ['scroll', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { addEventListener(ev, libera, { once: true, passive: true }); });

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img data-src="img/p/' + p.c + '.webp" decoding="async" alt="' + p.t + ', tatuagem de Vinicius Oliveira" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    if (solto) solta();
    observar();
  }
  aplicar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });
  d.querySelectorAll('.filtros button').forEach(function (b) {
    b.addEventListener('click', function () {
      d.querySelectorAll('.filtros button').forEach(function (x) { x.classList.toggle('on', x === b); });
      filtro = b.dataset.f; limite = passoN; aplicar();
    });
  });

  /* ---------- flash disponíveis ---------- */
  var fls = d.getElementById('flashes');
  FLASH.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'fl rev'; f.dataset.d = i;
    f.innerHTML = '<div class="ff"><img data-src="img/f/' + p.c + '.webp" decoding="async" alt="Flash ' + p.t + ', desenho de Vinicius Oliveira" width="720" height="1280"></div>' +
      '<figcaption><b>' + p.t + '</b><p>' + p.d + '</p><button class="bt bt-cor" type="button">Quero este</button></figcaption>';
    fls.appendChild(f);
  });
  observar();

  /* ---------- lightbox (tatuagens e desenhos) ---------- */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), quero = d.getElementById('lbQuero'), at = 0, lista = [];
  function abrirLb(i) {
    lista = visiveis().map(function (el) { return +el.dataset.i; });
    at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden';
  }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Vinicius Oliveira'; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  var MAPA = { old: 'Old school', fin: 'Fine line', bg: 'Black & grey' };
  function irForm(estilo, texto) {
    if (texto) ideia.value = texto;
    var r = form.querySelector('input[name=estilo][value="' + estilo + '"]'); if (r) r.checked = true;
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  }
  quero.addEventListener('click', function () { var p = OBRAS[lista[at]]; fechar(); irForm(MAPA[p.f], 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. '); });
  fls.addEventListener('click', function (e) { var f = e.target.closest('.fl'); if (!f) return; var p = FLASH[+f.dataset.d]; irForm('Flash de Portugal', 'Quero o flash "' + p.t + '". '); });
  d.getElementById('querFormacao').addEventListener('click', function (e) { e.preventDefault(); irForm('Formação para tatuador', 'Quero saber mais sobre a formação para tatuador (valores e próximas datas). '); });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Vinicius! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Onde:* ' + f.get('cidade'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
