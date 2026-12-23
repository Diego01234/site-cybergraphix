// Pop-up de fotos com carrossel e tela cheia (normalmente não precisa editar)
const temFotos = id => !!(FOTOS[id] && FOTOS[id].length);
let glLista = [], glPos = 0, glTimer = null, glX = null;
const glEl = id => document.getElementById(id);

function glCriar() {
  document.body.insertAdjacentHTML('beforeend', `
  <div id="gl" role="dialog" aria-modal="true">
    <div class="gl-caixa">
      <div class="gl-topo"><b id="glTitulo"></b>
        <button id="glCheia">⛶ Tela cheia</button><button id="glFechar" aria-label="Fechar">✕</button></div>
      <div class="gl-palco" id="glPalco">
        <button class="gl-seta" id="glAnt" aria-label="Anterior">‹</button>
        <img id="glImg" alt=""><p id="glErro"></p>
        <button class="gl-seta" id="glProx" aria-label="Próxima">›</button>
      </div>
      <div id="glConta"></div>
      <div class="gl-barra"><i id="glBarra"></i></div>
    </div>
  </div>`);
  glEl('glFechar').onclick = glFechar;
  glEl('glAnt').onclick = () => glIr(-1);
  glEl('glProx').onclick = () => glIr(1);
  glEl('glCheia').onclick = glCheia;
  glEl('gl').onclick = e => { if (e.target.id === 'gl') glFechar(); };
  glEl('glImg').onerror = () => { glEl('glImg').hidden = true; glEl('glErro').textContent = 'Foto não encontrada: img/' + glLista[glPos]; };
  const palco = glEl('glPalco');
  palco.ontouchstart = e => glX = e.touches[0].clientX;
  palco.ontouchend = e => { const d = e.changedTouches[0].clientX - glX; if (Math.abs(d) > 40) glIr(d < 0 ? 1 : -1); };
  document.addEventListener('keydown', e => {
    if (!glEl('gl').classList.contains('aberto')) return;
    if (e.key === 'Escape') glFechar();
    if (e.key === 'ArrowLeft') glIr(-1);
    if (e.key === 'ArrowRight') glIr(1);
  });
}
function glMostrar() {
  const img = glEl('glImg');
  img.hidden = false; glEl('glErro').textContent = '';
  img.src = 'img/' + glLista[glPos];
  glEl('glConta').textContent = glLista.length > 1 ? `${glPos + 1} / ${glLista.length}` : '';
  glEl('glAnt').hidden = glEl('glProx').hidden = glLista.length < 2;
}
// Reinicia a contagem; em tela cheia não fecha sozinho
function glContar() {
  clearTimeout(glTimer);
  const b = glEl('glBarra');
  b.style.animation = 'none'; void b.offsetWidth;
  if (!TEMPO_FECHAR || glEl('gl').classList.contains('cheia')) return;
  b.style.animation = `glTempo ${TEMPO_FECHAR}s linear forwards`;
  glTimer = setTimeout(glFechar, TEMPO_FECHAR * 1000);
}
function glIr(d) { glPos = (glPos + d + glLista.length) % glLista.length; glMostrar(); glContar(); }
function verFotos(id) {
  if (!glEl('gl')) glCriar();
  const p = PRODUCTS.find(x => x.id === id);
  glLista = FOTOS[id]; glPos = 0;
  glEl('glTitulo').textContent = p.full;
  glEl('glImg').alt = p.full;
  glEl('gl').classList.add('aberto');
  document.body.style.overflow = 'hidden';
  glMostrar(); glContar();
}
function glCheia() {
  const g = glEl('gl');
  const on = g.classList.toggle('cheia');
  glEl('glCheia').textContent = on ? '🗗 Reduzir' : '⛶ Tela cheia';
  // no iPhone não há tela cheia do navegador: a classe "cheia" já ocupa a tela toda
  if (on) g.requestFullscreen?.().catch(() => {});
  else if (document.fullscreenElement) document.exitFullscreen();
  glContar();
}
function glFechar() {
  clearTimeout(glTimer);
  if (glEl('gl').classList.contains('cheia')) glCheia();
  clearTimeout(glTimer);
  glEl('gl').classList.remove('aberto');
  document.body.style.overflow = '';
}
