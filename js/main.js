(function () {
  var d = document, WA = '351911059988';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: cada peça abre em close e afasta até inteira ---------- */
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
  /* rolagem: cada trecho traz a peça seguinte, do detalhe até inteira */
  var N = OBRAS_H.length, jan = d.getElementById('qJanela'), ficha = d.getElementById('ficha');
  var fT = ficha.querySelector('.f-t'), fS = ficha.querySelector('.f-s'), trilho = d.getElementById('trilho');
  var alaE = d.getElementById('alaE'), alaD = d.getElementById('alaD'), imgs = [], minis = [];
  OBRAS_H.forEach(function (o, k) {
    var im = d.createElement('img'); im.src = 'img/h/' + o.n + '.webp'; im.alt = o.alt; im.width = 1200; im.height = 1500;
    im.decoding = 'async'; im.style.transformOrigin = (o.f[0] * 100) + '% ' + (o.f[1] * 100) + '%';
    if (k === 0) im.fetchPriority = 'high';
    jan.appendChild(im); imgs.push(im);
    var b = d.createElement('button'); b.type = 'button'; b.className = 'mini'; b.setAttribute('aria-label', 'Ver ' + o.a[0]);
    b.innerHTML = '<img src="img/p/' + o.n + '.webp" alt="" width="720" height="900">';
    b.addEventListener('click', function () { irPeca(k); });
    (k < N / 2 ? alaE : alaD).appendChild(b); minis.push(b);
  });
  /* entrada simétrica: miniaturas de dentro para fora */
  minis.forEach(function (b, k) {
    var lado = k < N / 2 ? k : k - N / 2, col = lado % 2, lin = Math.floor(lado / 2);
    var dentro = k < N / 2 ? col === 1 : col === 0;
    if (matchMedia('(max-width:900px) and (min-height:501px)').matches) { var pos = k < N / 2 ? (N / 2 - 1 - k) : (k - N / 2); b.style.transitionDelay = (0.4 + pos * 0.07) + 's'; }
    else b.style.transitionDelay = (0.4 + (dentro ? 0 : 0.12) + lin * 0.07) + 's';
  });
  /* nome: letras sobem do centro para as pontas */
  var letras = d.getElementById('letras'), txt = letras.textContent, meio = (txt.length - 1) / 2;
  letras.textContent = '';
  txt.split('').forEach(function (ch, i) {
    var s = d.createElement('span'); s.className = 'l'; s.textContent = ch === ' ' ? ' ' : ch;
    s.style.transitionDelay = (0.1 + Math.abs(i - meio) * 0.035) + 's'; letras.appendChild(s);
  });

  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sai(t) { return 1 - Math.pow(1 - t, 3); }
  var alvo = 0, cur = 0, intro = reduz ? 1 : 0, t0 = 0, ativa = -1, rodando = false, ZOOM = 1300;
  function progresso() {
    var tot = hero.offsetHeight - innerHeight; if (tot <= 0) return 0;
    return lim(-hero.getBoundingClientRect().top / tot, 0, 1);
  }
  function desenha(raw) {
    var p = Math.min(1, raw / 0.92) * (N - 1), a = 0;
    for (var k = 0; k < N; k++) {
      var seg = k === 0 ? 1 : p - (k - 1), im = imgs[k], o = OBRAS_H[k];
      if (seg <= 0) { if (im.style.opacity !== '0') im.style.opacity = '0'; continue; }
      if (k > 0 && seg >= 0.45) a = k;
      var e = k === 0 ? intro : lim(seg / 0.7, 0, 1);
      var s = o.z - (o.z - 1) * sai(e);
      im.style.opacity = k === 0 ? Math.min(1, intro * 5) : lim(seg / 0.22, 0, 1);
      im.style.transform = 'translateZ(0) scale(' + s.toFixed(4) + ')';
    }
    trilho.style.transform = 'scaleX(' + raw.toFixed(4) + ')';
    if (a !== ativa) {
      ativa = a; var o2 = OBRAS_H[a];
      minis.forEach(function (b, k) { b.classList.toggle('on', k === a); });
      fT.classList.add('troca'); fS.classList.add('troca');
      setTimeout(function () { fT.textContent = o2.a[0]; fS.textContent = o2.a[1] + ' · ' + o2.b[0]; fT.classList.remove('troca'); fS.classList.remove('troca'); }, 220);
    }
  }
  function quadro(t) {
    if (intro < 1) intro = lim((t - t0) / ZOOM, 0, 1);
    cur += (alvo - cur) * 0.12;
    if (Math.abs(alvo - cur) < 0.0004) cur = alvo;
    desenha(cur);
    if (cur !== alvo || intro < 1) requestAnimationFrame(quadro); else rodando = false;
  }
  function anda() { alvo = progresso(); if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }
  function irPeca(k) {
    var tot = hero.offsetHeight - innerHeight;
    if (reduz || tot <= 0) { alvo = cur = (k / (N - 1)) * 0.92; desenha(cur); return; }
    scrollTo({ top: hero.offsetTop + (k / (N - 1)) * 0.92 * tot + 2, behavior: 'smooth' });
  }
  cur = alvo = progresso(); desenha(cur);
  addEventListener('scroll', anda, { passive: true });
  addEventListener('resize', anda);
  requestAnimationFrame(function () {
    setTimeout(function () { hero.classList.add('pronto'); t0 = performance.now(); if (!reduz) anda(); }, 30);
  });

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

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Vinicius Oliveira" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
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
    f.innerHTML = '<div class="ff"><img src="img/f/' + p.c + '.webp" alt="Flash ' + p.t + ', desenho de Vinicius Oliveira" width="720" height="1280"></div>' +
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
