
// ═══════════════════════════════════════════════════════
// ESTADO GLOBAL — tudo salvo no localStorage
// ═══════════════════════════════════════════════════════
const LS = {
  get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k,v) => localStorage.setItem(k, JSON.stringify(v)),
  del: k => localStorage.removeItem(k)
};


let PRICING = Object.assign(JSON.parse(JSON.stringify(DEFAULT_PRICING)), LS.get('cgx_pricing') || {});

// ═══════════════════════════════════════════════════════
// GROUPS — subgrupos do módulo 02 (calculadora de pedido)
// ───────────────────────────────────────────────────────
// Cada grupo vira um bloco com título e o SEU PRÓPRIO grid de cards.
//   id:    chave interna (é o que vai em "group:" de cada produto)
//   title: título do bloco
//   icon:  emoji ao lado do título
//   color: cor do título e da linha (var(--cyan) | var(--mag) | var(--yel) | var(--grn))
//
// ► A ORDEM desta lista = a ordem dos blocos na página.
// ► Para CRIAR um grupo: copie uma linha, troque o id/título e use esse
//   id no campo "group:" dos produtos (em PRODUCTS, logo abaixo).
// ► Para MOVER um produto de grupo: troque só o "group:" dele.
// ► Produto sem "group:" (ou com id que não existe aqui) cai num bloco
//   "OUTROS ITENS" automático no final — nada some da tela.
// ═══════════════════════════════════════════════════════
const SHOW_GROUP_NAV = true;   // ← false esconde os botões de filtro (📷 POLAROIDES · 🖼️ QUADROS · ...)
// ─── FILTRO POR GRUPO (módulo 02) ─────────────────────
// groupFilter = id do grupo que está filtrando (null = mostra todos).
// Clicar no botão do grupo filtra; clicar de novo nele (ou em "Limpar filtros") limpa.
// Os itens escondidos continuam no carrinho — o filtro só muda o que aparece na tela.
let groupFilter = null;

function setGroupFilter(id) {
  groupFilter = (groupFilter === id) ? null : id;
  applyGroupFilter();
}
function clearGroupFilter() {
  groupFilter = null;
  applyGroupFilter();
}
function applyGroupFilter() {
  let shown = 0, total = 0;
  document.querySelectorAll('#productGrid .group-block').forEach(b => {
    const n    = b.querySelectorAll('.product-card').length;
    const hide = groupFilter && b.id !== 'grp-' + groupFilter;
    total += n;
    if (!hide) shown += n;
    b.classList.toggle('is-hidden', !!hide);
  });
  document.querySelectorAll('.group-chip').forEach(c =>
    c.classList.toggle('active', c.dataset.group === groupFilter));
  const bar  = document.getElementById('groupFilterBar');
  const info = document.getElementById('groupFilterInfo');
  if (bar)  bar.style.display = groupFilter ? 'flex' : 'none';
  if (info) info.textContent  = groupFilter ? `mostrando ${shown} de ${total} itens` : '';
}




// Monta o selo "DE / POR" do card (vazio se o item não tem preço antigo)
function promoHtml(p) {
  const de = PROMO_NATAL[p.id];
  const t  = PRICING[p.tk];
  if (!de || !t || !t.length) return '';
  const por = t[0].u;
  if (por >= de) return '';                                   // só mostra se realmente ficou mais barato
  const off = Math.round((1 - por / de) * 100);
  const from = t.length > 1 ? '<span class="promo-from">a partir de</span> ' : '';
  return `<div class="promo-box">
      <span class="promo-off">-${off}%</span>
      <span class="promo-flag">🎄 PROMOÇÃO DE NATAL</span>
      <div class="promo-de">DE: <s>${fmt(de)}</s></div>
      <div class="promo-por">POR: ${from}<strong>${fmt(por)}</strong></div>
    </div>`;
}

const qty = {};
PRODUCTS.forEach(p => qty[p.id] = 0);

// ─── PRICING HELPERS ─────────────────────────────────
function getPrice(p, q) {
  if (!q) return null;
  const t = PRICING[p.tk];
  if (!t || !t.length) return null;
  let pr = t[0].u;
  for (let i = 0; i < t.length; i++) if (q >= t[i].q) pr = t[i].u;
  return pr;
}
function fmt(v) { return v.toLocaleString('pt-BR', {style:'currency', currency:'BRL'}); }

let embalagem = null;   // null = cliente ainda não escolheu

const isChaveiro = id => PRODUCTS.find(p => p.id === id)?.group === 'chaveiros';
const qtdChaveiros = () => simCart.reduce((s, i) => s + (isChaveiro(i.id) ? i.qty : 0), 0);

// Linha da embalagem para n chaveiros (null se não há chaveiro ou escolha)
function embalagemInfo(n = qtdChaveiros()) {
  if (!n || !embalagem) return null;
  const e = EMBALAGENS[embalagem];
  const total = e.v * n;
  return { total, texto: e.v ? `${e.nome}: ${n} x ${fmt(e.v)} = ${fmt(total)}` : e.nome };
}
// Barra o envio/cópia enquanto o cliente não escolher
function faltaEmbalagem(n = qtdChaveiros()) {
  if (!n || embalagem) return false;
  activateCyberView('chaveiros');
  showToast('⚠ Escolha: somente chaveiros ou com embalagem.');
  return true;
}
function duvidaChaveiro(id) {
  const p = PRODUCTS.find(x => x.id === id);
  const msg = p ? `Olá! Quero saber mais sobre o ${p.full} (${fmt(PRICING[p.tk][0].u)}).`
                : 'Olá! Quero saber mais sobre os chaveiros personalizados.';
  window.open(`https://wa.me/5592994120494?text=${encodeURIComponent(msg)}`, '_blank');
}
function renderChaveiros() {
  document.getElementById('kcOpcoes').innerHTML = Object.entries(EMBALAGENS).map(([k, e]) =>
    `<label><input type="radio" name="embalagem" value="${k}" onchange="embalagem=this.value;refreshOrderUI()">
     <span>${e.nome}${e.v ? ` <b>(+ ${fmt(e.v)})</b>` : ''}</span></label>`).join('');
  document.getElementById('chaveirosGrid').innerHTML = [['C','Personalizados'],['P','Plastificados']].map(([sec, t]) =>
    `<div class="group-block" style="--gc:var(--mag)"><div class="group-head"><h3 class="group-title">${t}</h3><span class="group-line"></span></div>
     <div class="product-grid">${PRODUCTS.filter(p => p.group === 'chaveiros' && p.sec === sec).map(renderCard).join('')}</div></div>`).join('');
}

// ─── ABAS EXTRAS (lista em js/produtos.js) ─────────────
function renderAbasExtras() {
  ABAS_EXTRAS.forEach(a => {
    document.getElementById('tab-pedido').insertAdjacentHTML('beforebegin',
      `<button class="cg-tab" data-view="${a.id}" id="tab-${a.id}" role="tab" type="button">${a.icone}  ${a.titulo}</button>`);
    document.getElementById('cg-view-pedido').insertAdjacentHTML('beforebegin',
      `<div class="cg-view" id="cg-view-${a.id}" role="tabpanel"><section><div class="container"><h2 class="sec-title">${a.titulo}</h2>
       <div class="product-grid">${PRODUCTS.filter(p => p.group === a.id).map(renderCard).join('')}</div></div></section></div>`);
  });
}

// ─── RENDER PRODUCTS ─────────────────────────────────
// Monta o módulo 02 em BLOCOS (um por grupo de GROUPS).
// Cada bloco tem título + o seu próprio grid de cards.
function renderCard(p) {
  const mn = p.min > 1 ? `mín. ${p.min} un` : 'a partir de 1 un';
  return `<div class="product-card" id="pc-${p.id}">
      <div class="product-icon">${p.icon}</div>
      <p class="product-name">${p.name}</p>
      <p class="product-size">${p.size}</p>
      ${p.desc ? `<p class="kc-desc">${p.desc}</p>` : ''}
      <!-- ↓ Selo "DE / POR" da promoção de Natal (valores em PROMO_NATAL) -->
      ${promoHtml(p)}
      <div class="qty-row">
        <button class="qty-btn" onclick="chg('${p.id}',-1)">−</button>
        <input class="qty-in" type="number" id="q-${p.id}" value="0" min="0" onchange="setQ('${p.id}',parseInt(this.value)||0)">
        <button class="qty-btn" onclick="chg('${p.id}',1)">+</button>
      </div>
      <div class="u-price" id="up-${p.id}"><span class="tier-note">${mn}</span></div>
      <!-- ↓ Hint de desconto progressivo — controlado por updPrice() -->
      <div class="discount-hint" id="dh-${p.id}"></div>

      <!-- ↓ Botões do card — ficam escondidos até a quantidade ser > 0 (junto com o hint) -->
      <div class="card-actions" id="ca-${p.id}">
        <!-- Adiciona ao carrinho; depois de adicionado vira "NO CARRINHO" (e abre o carrinho ao clicar) -->
        <button class="cart-item-btn" id="ab-${p.id}" onclick="cardCartAction('${p.id}')">
          🛒 ADICIONAR AO CARRINHO
        </button>
        <!-- Envia SÓ este item direto para o WhatsApp -->
        <button class="send-item-btn" id="sb-${p.id}" onclick="sendItemWpp('${p.id}')">
          📲 ENVIAR ESSE PEDIDO
        </button>
      </div>
      ${temFotos(p.id) ? `<button class="gl-ver" onclick="verFotos('${p.id}')">👁 Visualizar</button>` : ''}
      ${p.group === 'chaveiros' ? `<button class="kc-ask" onclick="duvidaChaveiro('${p.id}')">Quero saber mais</button>` : ''}
    </div>`;
}

function renderProducts() {
  // 1) separa os produtos por grupo (na ordem de GROUPS)
  const known  = GROUPS.map(g => g.id);
  const blocks = GROUPS.map(g => ({ g, items: PRODUCTS.filter(p => p.group === g.id) }));
  // 2) produto sem grupo válido → bloco automático no final (nada some da tela)
  const orphans = PRODUCTS.filter(p => !known.includes(p.group) && p.group !== 'chaveiros' && !ABAS_EXTRAS.some(a => a.id === p.group));
  if (orphans.length) blocks.push({ g: { id:'outros-auto', title:'OUTROS ITENS', icon:'✨', color:'var(--yel)' }, items: orphans });
  const shown = blocks.filter(b => b.items.length);       // grupo vazio não aparece

  // 3) botões de filtro no topo (só fazem sentido com 2+ grupos)
  const nav = (SHOW_GROUP_NAV && shown.length > 1)
    ? `<div class="group-nav">
        <div class="group-chips">${shown.map(b =>
          `<button class="group-chip" data-group="${b.g.id}" style="--gc:${b.g.color}" onclick="setGroupFilter('${b.g.id}')">${b.g.icon} ${b.g.title}</button>`).join('')}</div>
        <!-- ↓ Barra "Limpar filtros": só aparece com um filtro ativo (applyGroupFilter) -->
        <div class="group-filter-bar" id="groupFilterBar">
          <button class="group-clear-btn" onclick="clearGroupFilter()">✕ LIMPAR FILTROS</button>
          <span class="group-filter-info" id="groupFilterInfo"></span>
        </div>
      </div>`
    : '';

  // 4) um bloco por grupo: título + grid de cards
  document.getElementById('productGrid').innerHTML = nav + shown.map(b => `
    <div class="group-block" id="grp-${b.g.id}" style="--gc:${b.g.color}">
      <div class="group-head">
        <span class="group-icon">${b.g.icon}</span>
        <h3 class="group-title">${b.g.title}</h3>
        <span class="group-count">${b.items.length} ${b.items.length === 1 ? 'item' : 'itens'}</span>
        <span class="group-line"></span>
      </div>
      <div class="product-grid">${b.items.map(renderCard).join('')}</div>
    </div>`).join('');
}

function chg(id, d) {
  const p = PRODUCTS.find(x => x.id === id);
  let v = qty[id] + d;
  if (v < 0) v = 0;
  if (v > 0 && v < p.min) {
    if (d > 0) v = p.min; // snap up to min when adding
    else { v = 0; } // snap to 0 when subtracting below min
  }
  qty[id] = v;
  document.getElementById('q-' + id).value = v;
  onCardQtyChanged(id);   // ↓ atualiza preço, carrinho (se o item já está nele), resumo e simulador
}
function setQ(id, v) {
  const p = PRODUCTS.find(x => x.id === id);
  if (isNaN(v) || v < 0) v = 0;
  if (v > 0 && v < p.min) {
    showToast(`⚠ MÍNIMO: ${p.min} unidades para ${p.name}!`);
    v = p.min;
    document.getElementById('q-' + id).value = v;
  }
  qty[id] = v;
  onCardQtyChanged(id);   // ↓ atualiza preço, carrinho (se o item já está nele), resumo e simulador
}
// ════════════════════════════════════════════════════════
// getNextTier — encontra o próximo nível de desconto
// disponível acima da quantidade atual.
// Retorna objeto com dados do próximo tier, ou null se já
// está no melhor preço (ou se não há próximo tier).
// ════════════════════════════════════════════════════════
function getNextTier(p, q) {
  const t = PRICING[p.tk];
  if (!t || t.length < 2) return null;
  // Acha o índice do tier atual
  let curIdx = 0;
  for (let i = 0; i < t.length; i++) {
    if (q >= t[i].q) curIdx = i;
  }
  const nextIdx = curIdx + 1;
  if (nextIdx >= t.length) return null; // já no último tier
  return {
    qty:       t[nextIdx].q,             // quantidade mínima do próximo tier
    unitPrice: t[nextIdx].u,             // preço/un no próximo tier
    curPrice:  t[curIdx].u,              // preço/un atual
    need:      t[nextIdx].q - q,         // unidades que faltam para atingir
  };
}

// ════════════════════════════════════════════════════════
// updPrice — atualiza o display de preço e o hint de
// desconto progressivo de um card de produto.
// Chamada sempre que a quantidade de um produto muda.
// ════════════════════════════════════════════════════════
function updPrice(id) {
  const p  = PRODUCTS.find(x => x.id === id);
  const q  = qty[id];
  const el = document.getElementById('up-' + id);
  // ↓ div do hint de desconto progressivo (pode ser null em produtos sem desconto)
  const dh = document.getElementById('dh-' + id);
  // ↓ Botões do card ("Adicionar ao carrinho" + "Enviar esse pedido"):
  //   aparecem só quando há quantidade (somem junto com o hint)
  const ca = document.getElementById('ca-' + id);
  const ab = document.getElementById('ab-' + id);
  const pc = document.getElementById('pc-' + id);
  const inCart = cartQty(id) > 0;     // se está no carrinho, o card acompanha a quantidade dele
  if (ca) ca.style.display = q > 0 ? 'flex' : 'none';
  if (ab && q > 0) {
    ab.textContent = inCart ? `✓ NO CARRINHO · ${q} un ▸ VER` : '🛒 ADICIONAR AO CARRINHO';
    ab.classList.toggle('in-cart', inCart);
  }
  if (pc) pc.classList.toggle('in-cart', inCart);

  // ── Sem quantidade selecionada: exibe quantidade mínima ──
  if (!q) {
    el.innerHTML = `<span class="tier-note">mín. ${p.min} un</span>`;
    if (dh) dh.style.display = 'none';
    return;
  }

  const pr = getPrice(p, q);
  if (!pr) {
    el.innerHTML = `<span class="tier-note">preço não disponível</span>`;
    if (dh) dh.style.display = 'none';
    return;
  }

  // ── Exibe preço/un e subtotal atual ──
  // ↓ Para mudar o texto do preço exibido, edite o template abaixo
  el.innerHTML = `<strong>${fmt(pr)}</strong>/un → subtotal <strong>${fmt(pr * q)}</strong>`;

  // ── Hint de desconto progressivo ──
  // ↓ Para adicionar/remover produtos com hint, edite este array:
  const showDiscount = ['Pequena', 'media', 'grande', 'custom', 'foto10x15', 'chaveiros', 'photocards'].includes(id);
  if (!dh || !showDiscount) return;

  const next = getNextTier(p, q);

  if (!next) {
    // Já no melhor preço disponível
    dh.innerHTML = `<span class="best-price">✓ Você já está no melhor preço!</span>`;
    dh.style.display = 'block';
    return;
  }

  // Calcula quanto o cliente pagaria com next.qty unidades
  // no preço atual vs no próximo nível
  const totalAtual = pr * next.qty;            // custo com preço atual p/ next.qty un
  const totalNext  = next.unitPrice * next.qty; // custo no próximo nível p/ next.qty un
  const economia   = totalAtual - totalNext;    // diferença = economia

  // ↓ Para alterar o texto do hint, edite o template abaixo:
  dh.innerHTML = `
    Adicionando <strong>mais ${next.need} un</strong> (total ${next.qty}),
    em vez de <strong>${fmt(totalAtual)}</strong> você paga apenas
    <strong>${fmt(totalNext)}</strong> com nosso desconto progressivo.
    <span class="save-line">💰 Economia de ${fmt(economia)} nessa compra!</span>`;
  dh.style.display = 'block';
}
function updSummary() {
  const el    = document.getElementById('sumItems');
  const tot   = document.getElementById('sumTotal');
  const tv    = document.getElementById('totVal');
  const pend  = document.getElementById('sumPending');
  const acts  = document.getElementById('sumActions');
  const lines  = cartLines();
  const drafts = pendingDrafts();

  // ── Itens do carrinho ──
  if (!lines.length) {
    el.innerHTML = '<p class="empty-msg">&gt; carrinho vazio — escolha os itens e toque em "Adicionar ao carrinho"</p>';
    tot.style.display = 'none';
  } else {
    el.innerHTML = lines.map(l => `<div class="sum-item"><span>${l.p.icon} ${l.p.full} × ${l.qty} un</span><span class="r">${fmt(l.total)}</span><button class="sum-del" onclick="cartRemove('${l.id}')" title="Remover do pedido">✕</button></div>`).join('');
    const emb = embalagemInfo();
    if (emb) el.innerHTML += `<div class="sum-item"><span>🎁 ${emb.texto}</span></div>`;
    tot.style.display = 'flex';
    tv.textContent = fmt(cartTotal());
  }

  // ── Aviso: itens escolhidos nos cards que ainda NÃO estão no carrinho ──
  if (drafts.length) {
    pend.innerHTML = `<div class="sum-pending-title">⚠ AINDA NÃO ESTÃO NO CARRINHO</div>`
      + drafts.map(p => `<div>${p.icon} ${p.full} × ${qty[p.id]} un</div>`).join('')
      + `<button class="sum-pending-btn" onclick="addPendingToCart()">🛒 ADICIONAR AO CARRINHO</button>`;
    pend.style.display = 'block';
  } else {
    pend.style.display = 'none';
    pend.innerHTML = '';
  }

  // ── Botão "Limpar pedido": só aparece se há algo para limpar ──
  acts.style.display = (lines.length || drafts.length) ? 'flex' : 'none';
}

// PRICE TABLE MODAL



// ─── WHATSAPP ────────────────────────────────────────
// ═══════════════════════════════════════════════════════
// TEXTO DO PEDIDO — usado pelo WhatsApp E pelo "Copiar pedido"
// ───────────────────────────────────────────────────────
// buildPedidoText() monta o texto UMA vez só. Assim o que vai
// para o WhatsApp e o que é copiado são sempre idênticos.
// ↓ Para mudar o texto do pedido, edite SÓ esta função.
// ═══════════════════════════════════════════════════════
function buildPedidoText() {
  const items = cartLines();
  const impCart = window.impGetCartData ? window.impGetCartData() : null;
  if (!items.length && !(impCart && impCart.count)) return null;   // carrinho vazio

  let grand = 0;
  let lines = ['*PEDIDO - Cyber Graphix*', '', '*ITENS:*'];
  items.forEach(l => {
    grand += l.total;
    lines.push(`- ${l.p.full}: ${l.qty} un x ${fmt(l.unit)} = *${fmt(l.total)}*`);
  });
  const emb = embalagemInfo();
  if (emb) { grand += emb.total; lines.push('', '*EMBALAGEM DOS CHAVEIROS:*', `- ${emb.texto}`); }
  if (impCart && impCart.count) {
    lines.push('', '*IMPRESSÃO & ENCADERNAÇÃO:*', ...impCart.messageLines);
    grand += impCart.total;
  }
  lines.push('', `*TOTAL FINAL: ${fmt(grand)}*`);
  lines.push('','_Pedido via Cyber Graphix_');
  return lines.join('\n');
}

// ─── copyToClipboard ─────────────────────────────────
// Copia um texto para a área de transferência.
// Usa a API moderna e, se o navegador bloquear, um método antigo de reserva.
function copyToClipboard(text) {
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);   // ← necessário no iPhone
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  };
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallback());
  }
  return Promise.resolve(fallback());
}

// ─── copiarPedido ────────────────────────────────────
// Botão "COPIAR PEDIDO" do carrinho: copia o MESMO texto do WhatsApp.
// ↓ Para mudar a mensagem de aviso, edite os showToast abaixo.
function copiarPedido() {
  if (faltaEmbalagem()) return;
  const txt = buildPedidoText();
  if (!txt) { showToast('⚠ Carrinho vazio! Escolha um item e toque em "Adicionar ao carrinho".'); return; }
  const faltando = pendingDrafts().length;   // itens escolhidos no card mas fora do carrinho
  copyToClipboard(txt).then(ok => {
    if (!ok) { showToast('⚠ Não consegui copiar. Tente novamente.'); return; }
    showToast(faltando
      ? '📋 Pedido copiado! (itens fora do carrinho não entraram)'
      : '📋 Pedido copiado!', true);
  });
}

// ─── sendWpp ─────────────────────────────────────────
function sendWpp() {
  // ↓ Itens escolhidos no card mas fora do carrinho: pergunta antes de enviar
  const pend = pendingDrafts();
  if (pend.length) {
    const nomes = pend.map(p => `• ${p.full} × ${qty[p.id]} un`).join('\n');
    if (!confirm(`Estes itens ainda NÃO estão no carrinho:\n\n${nomes}\n\nAdicionar ao pedido e enviar?`)) return;
    pend.forEach(p => { cartSet(p.id, qty[p.id]); updPrice(p.id); });
    refreshOrderUI();
  }

  if (faltaEmbalagem()) return;
  const txt = buildPedidoText();
  if (!txt) { showToast('⚠ Carrinho vazio! Escolha um item e toque em "Adicionar ao carrinho".'); return; }

  // increment pedidos counter
  const cnt = (LS.get('cgx_pedidos') || 0) + 1;
  LS.set('cgx_pedidos', cnt);
  window.open(`https://wa.me/5592994120494?text=${encodeURIComponent(txt)}`,'_blank');
  showToast('✓ ABRINDO O WHATSAPP', true);
}

// ─── sendItemWpp ─────────────────────────────────────
// Envia pelo WhatsApp SOMENTE o item do card clicado.
// ↓ Para mudar o número, edite 5592994120494 abaixo.
function sendItemWpp(id) {
  const p = PRODUCTS.find(x => x.id === id);
  const q = qty[id];
  if (!p || !q) { showToast('⚠ Escolha a quantidade primeiro!'); return; }

  const pr  = getPrice(p, q);
  const sub = pr * q;
  const n = isChaveiro(id) ? q : 0;
  if (faltaEmbalagem(n)) return;
  const emb = embalagemInfo(n);

  const lines = [
    '*PEDIDO - Cyber Graphix*', '',
    '*ITEM:*',
    `- ${p.full}: ${q} un x ${fmt(pr)} = *${fmt(sub)}*`, '',
    ...(emb ? [`Embalagem: ${emb.texto}`, ''] : []),
    `*TOTAL: ${fmt(sub + (emb ? emb.total : 0))}*`, '',
    '_Pedido via Cyber Graphix_'
  ];

  window.open(`https://wa.me/5592994120494?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
  showToast('✓ PEDIDO ENVIADO!', true);
}

function v(id) { const el=document.getElementById(id); return el ? el.value.trim() : ''; }

// ─── TOAST ───────────────────────────────────────────
function showToast(msg, ok=false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast' + (ok ? ' ok' : '');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

// ─── SCROLL TOP ──────────────────────────────────────
window.addEventListener('scroll', () => {
  document.getElementById('scrollTop').classList.toggle('vis', window.scrollY > 400);
});



// ═══════════════════════════════════════════════════════
// VARIÁVEIS GLOBAIS DO SIMULADOR
// ═══════════════════════════════════════════════════════
// simCart: array de itens adicionados pelo cliente
//   Cada item: { id, qty }  (nome e preço vêm de PRODUCTS/PRICING)
// simCartVisible: controla se o painel do carrinho está aberto
// ═══════════════════════════════════════════════════════
let simCart        = [];   // itens no carrinho do simulador
let simCartVisible = false; // estado do painel do carrinho

// ─── runSimulator ────────────────────────────────────
// Chamado pelo oninput dos campos simQty e simBudget.
// Lê qual campo foi preenchido e chama a função correta.
// Se ambos tiverem valor, prioriza o que foi editado por último.
function runSimulator() {
  const qty    = Math.floor(parseFloat(document.getElementById('simQty').value)) || 0;  // ↓ só números inteiros
  const budget = parseFloat(document.getElementById('simBudget').value) || 0;

  // Se nenhum campo tem valor, esconde a tabela
  if (!qty && !budget) {
    document.getElementById('simResults').style.display = 'none';
    return;
  }

  document.getElementById('simResults').style.display = 'block';

  if (qty > 0) {
    renderSimByQty(qty);    // modo A: por quantidade
  } else {
    renderSimByBudget(budget); // modo B: por valor
  }
}
function simInputChanged(origem) {
  const qtyEl = document.getElementById('simQty');
  const budEl = document.getElementById('simBudget');

  if (origem === 'qty'    && qtyEl.value !== '') budEl.value = '';
  if (origem === 'budget' && budEl.value !== '') qtyEl.value = '';

  runSimulator();
}
// ─── renderSimByQty ──────────────────────────────────
// Modo A: o cliente digitou uma quantidade.
// Para cada produto, calcula o preço nessa quantidade.
// Se a quantidade está abaixo do mínimo, mostra aviso.
function renderSimByQty(qty) {
  const rows = [];

  // ↓ PRODUCTS e PRICING são definidos mais abaixo no código.
  //   Qualquer produto adicionado ao array PRODUCTS aparecerá aqui.
  PRODUCTS.forEach(p => {
    const tiers = PRICING[p.tk]; // tabela de preços deste produto
    if (!tiers) return;

    const minQty = tiers[0].q;   // quantidade mínima deste produto

    if (qty < minQty) {
      // Quantidade abaixo do mínimo — mostra aviso
      rows.push(buildSimRow(p, qty, null, null,
        `<span class="sim-badge-min">MÍNIMO ${minQty} un</span><br>
         <span class="sim-badge-need">faltam ${minQty - qty} fotos</span>`,
        true // disabled
      ));
    } else {
      // Quantidade válida — calcula preço
      const unitPrice = getPriceSim(p, qty);
      const total     = unitPrice * qty;
      rows.push(buildSimRow(p, qty, unitPrice, total,
        `<span class="sim-badge-ok">✓ quantidade OK</span>`,
        false
      ));
    }
  });

  simPutRows(rows);
  updateSimFooter();
}

// ─── renderSimByBudget ───────────────────────────────
// Modo B: o cliente digitou um valor em reais.
// Para cada produto, calcula quantas fotos ele consegue
// com esse orçamento (começando pelo menor preço viável).
function renderSimByBudget(budget) {
  const rows = [];

  PRODUCTS.forEach(p => {
    const tiers = PRICING[p.tk];
    if (!tiers) return;

    // Tenta encaixar o budget nas faixas de preço:
    // começa da faixa mais barata e vai subindo até
    // encontrar uma que caiba no orçamento
    let bestQty   = 0;
    let bestPrice = 0;

    // Percorre faixas do maior para o menor preço
    // (menor preço = maior quantidade = melhor negócio)
    for (let i = tiers.length - 1; i >= 0; i--) {
      const tier = tiers[i];
      if (budget >= tier.q * tier.u) {
        // Quantas fotos inteiras cabe no orçamento nessa faixa?
        // Ex: R$18 ÷ R$1,50/un = 12 fotos (mas mínimo é 16)
        // A faixa define o preço; a quantidade é calculada
        const possible = Math.floor(budget / tier.u);
        if (possible >= tier.q) {
          bestQty   = possible;
          bestPrice = tier.u;
          break; // encontrou a melhor faixa
        }
      }
    }

    if (bestQty === 0) {
      // Orçamento não cobre nem a quantidade mínima
      const minCost = tiers[0].q * tiers[0].u;
      rows.push(buildSimRow(p, tiers[0].q, tiers[0].u, minCost,
        `<span class="sim-badge-min">MÍNIMO ${fmt(minCost)}</span><br>
         <span class="sim-badge-need">faltam ${fmt(minCost - budget)}</span>`,
        true
      ));
    } else {
      const total = bestPrice * bestQty;
      rows.push(buildSimRow(p, bestQty, bestPrice, total,
        `<span class="sim-badge-ok">✓ cabe no orçamento</span>`,
        false
      ));
    }
  });

  simPutRows(rows);
  updateSimFooter();
}

// ─── simPutRows ──────────────────────────────────────
// Grava as linhas na tabela do simulador. Também informa ao CSS quantas
// linhas cabem em cada coluna (--sim-rows), para o modo de 2 colunas
// listar de cima para baixo: coluna 1 e depois coluna 2.
function simPutRows(rows) {
  const el = document.getElementById('simRows');
  el.innerHTML = rows.join('');
  el.style.setProperty('--sim-rows', Math.ceil(rows.length / 2));
}

// ─── getPriceSim ─────────────────────────────────────
// Versão simplificada de getPrice() para o simulador.
// Recebe um produto e uma quantidade e retorna o preço/un.
function getPriceSim(p, qty) {
  const tiers = PRICING[p.tk];
  if (!tiers) return 0;
  let price = tiers[0].u;
  for (const tier of tiers) {
    if (qty >= tier.q) price = tier.u;
  }
  return price;
}

// ─── buildSimRow ─────────────────────────────────────
// Monta o HTML de uma linha da tabela de resultados.
// Parâmetros:
//   p         → objeto do produto (PRODUCTS)
//   qty       → quantidade calculada
//   unitPrice → preço por unidade (null se inválido)
//   total     → total em reais (null se inválido)
//   infoHtml  → HTML da coluna de info (badge ou hint)
//   disabled  → true se a quantidade está abaixo do mínimo
//
// ↓ O checkbox reflete o CARRINHO: fica marcado quando este
//   produto está no carrinho exatamente com esta quantidade.
//   Marcar = entra no carrinho · Desmarcar = sai do carrinho.
function buildSimRow(p, qty, unitPrice, total, infoHtml, disabled) {
  const disAttr  = disabled ? 'disabled' : '';
  const disClass = disabled ? 'disabled' : '';
  const chkId    = `simChk_${p.id}`;

  const inCart  = cartQty(p.id);                 // quantidade deste produto no carrinho (0 = fora)
  const checked = !disabled && inCart === qty;   // marcado só se for a MESMA quantidade
  // ↓ Linha extra sob o nome: aparece também no celular (as colunas de info somem lá)
  const cartNote = inCart
    ? `<span class="sim-cart-note">${checked ? '✓' : '🛒'} no carrinho: ${inCart} un</span>`
    : '';

  return `<div class="sim-row ${disClass} ${checked ? 'selected' : ''}" id="simRow_${p.id}">
    <!-- Checkbox: desabilitado se produto indisponível na qtd -->
    <div class="sim-col sim-col--check">
      <input type="checkbox" class="sim-check" id="${chkId}"
             data-id="${p.id}"
             data-qty="${qty}"
             data-unit="${unitPrice || 0}"
             data-total="${total || 0}"
             data-name="${p.full}"
             ${disAttr} ${checked ? 'checked' : ''}
             onchange="simToggleRow(this)">
    </div>
    <!-- Nome e tamanho do produto -->
    <div class="sim-col" style="flex-direction:column;align-items:flex-start">
      <span class="sim-prod-name">${p.icon} ${p.name}</span>
      <span class="sim-prod-size">${p.size}</span>
      ${cartNote}
    </div>
    <!-- Quantidade -->
    <div class="sim-col sim-col--qty">
      <span class="sim-qty-val">${disabled ? '—' : qty}</span>
    </div>
    <!-- Preço por unidade -->
    <div class="sim-col sim-col--unit">
      <span class="sim-unit-val">${unitPrice ?   fmt(unitPrice) : '—'}</span>
    </div>
    <!-- Total -->
    <div class="sim-col sim-col--total">
      <span class="sim-total-val">${total ? fmt(total) : '—'}</span>
    </div>
    <!-- Info: hint de desconto ou aviso de mínimo -->
    <div class="sim-col sim-col--info">
      <span class="sim-info-cell">${infoHtml}</span>
    </div>
  </div>`;
}

// ─── updateSimFooter ─────────────────────────────────
// Rodapé da tabela do simulador: mostra quantos produtos desta
// simulação estão marcados (= no carrinho) e o total deles.
// Botões: "Ver carrinho" e "Enviar simulação".
function updateSimFooter() {
  const checkboxes = document.querySelectorAll('.sim-check:checked');
  const footer     = document.getElementById('simFooter');
  const info       = document.getElementById('simSelectedInfo');

  if (checkboxes.length === 0) {
    footer.style.display = 'none';
    return;
  }

  let total = 0;
  checkboxes.forEach(chk => { total += parseFloat(chk.dataset.total) || 0; });

  info.textContent = `🛒 ${checkboxes.length} produto(s) marcado(s) no carrinho — Total: ${fmt(total)}`;
  footer.style.display = 'flex';
}

// ═══════════════════════════════════════════════════════
// CARRINHO — É ELE QUE GUARDA O PEDIDO
// ───────────────────────────────────────────────────────
// simCart = [{ id, qty }]
//   Nome e preço NÃO são guardados: vêm de PRODUCTS + PRICING
//   na hora de mostrar. Assim o valor é sempre o da tabela.
//
// REGRA DE SINCRONIA (para o cliente não se perder):
//   se um produto está no carrinho, a quantidade do card
//   (módulo 02) é igual à do carrinho — mexeu em um, muda no outro.
//   Se não está no carrinho, o card é só um "rascunho".
//
// Quem mexe no carrinho:
//   • módulo 01 → marcar/desmarcar o checkbox
//   • módulo 02 → botão "Adicionar ao carrinho" do card
//   • carrinho/resumo → botão ✕ em cada item
//   • módulo 03 → botão "Limpar pedido" (zera tudo)
// ═══════════════════════════════════════════════════════

// Quantidade de um produto no carrinho (0 = não está)
function cartQty(id) {
  const it = simCart.find(i => i.id === id);
  return it ? it.qty : 0;
}

// Linhas do carrinho já com preço calculado
function cartLines() {
  return simCart.map(it => {
    const p  = PRODUCTS.find(x => x.id === it.id);
    const pr = getPrice(p, it.qty);
    return { p, id: it.id, qty: it.qty, unit: pr, total: pr * it.qty };
  });
}
function cartTotal() { const base = cartLines().reduce((s, l) => s + l.total, 0); const extra = window.impGetCartData ? window.impGetCartData() : null; return base + (extra ? extra.total : 0) + (embalagemInfo()?.total || 0); }

// Itens com quantidade escolhida no card, mas FORA do carrinho
function pendingDrafts() {
  return PRODUCTS.filter(p => qty[p.id] > 0 && !cartQty(p.id));
}

// Coloca/atualiza/remove um item (q <= 0 remove). Só mexe na lista.
function cartSet(id, q) {
  const i = simCart.findIndex(x => x.id === id);
  if (q > 0) { if (i >= 0) simCart[i].qty = q; else simCart.push({ id, qty: q }); }
  else if (i >= 0) simCart.splice(i, 1);
}

// Define a quantidade mostrada no card (módulo 02)
function setCardQty(id, v) {
  qty[id] = v;
  document.getElementById('q-' + id).value = v;
  updPrice(id);
}

// Atualiza TUDO que depende do carrinho: painel, resumo e o simulador
function refreshOrderUI() {
  renderCart();
  updSummary();
  const res = document.getElementById('simResults');
  // ↓ refaz a tabela do módulo 01 para os checkboxes acompanharem o carrinho
  if (res && res.style.display !== 'none') runSimulator();
}

// Chamado por chg() e setQ() sempre que a quantidade do card muda
function onCardQtyChanged(id) {
  if (cartQty(id)) cartSet(id, qty[id]);   // já está no carrinho: acompanha o card (0 = sai)
  updPrice(id);
  refreshOrderUI();
}

// Botão "Adicionar ao carrinho" do card (vira "No carrinho" depois de adicionar)
function cardCartAction(id) {
  if (cartQty(id)) { showCart(); return; }          // já está: abre o carrinho
  const p = PRODUCTS.find(x => x.id === id);
  if (!qty[id]) { showToast('⚠ Escolha a quantidade primeiro!'); return; }
  cartSet(id, qty[id]);
  updPrice(id);
  refreshOrderUI();
  bumpFab();
  showToast(`🛒 ${p.full} (${qty[id]} un) no carrinho!`, true);
}

// Checkbox do simulador (módulo 01): marcar = entra · desmarcar = sai
function simToggleRow(chk) {
  const id = chk.dataset.id;
  const q  = parseInt(chk.dataset.qty);
  const p  = PRODUCTS.find(x => x.id === id);
  if (chk.checked) {
    cartSet(id, q);
    setCardQty(id, q);                 // mantém o card (módulo 02) igual ao carrinho
    refreshOrderUI();
    bumpFab();
    showToast(`🛒 ${p.full} (${q} un) no carrinho!`, true);
  } else {
    cartSet(id, 0);
    setCardQty(id, 0);
    refreshOrderUI();
    showToast(`🗑 ${p.full} saiu do carrinho`);
  }
}

// Botão ✕ (carrinho e resumo): tira o item do pedido e zera o card dele
function cartRemove(id) {
  const p = PRODUCTS.find(x => x.id === id);
  cartSet(id, 0);
  setCardQty(id, 0);
  refreshOrderUI();
  showToast(`🗑 ${p.full} removido`);
}

// Aviso do resumo: leva os itens "rascunho" para o carrinho
function addPendingToCart() {
  const pend = pendingDrafts();
  if (!pend.length) return;
  pend.forEach(p => { cartSet(p.id, qty[p.id]); updPrice(p.id); });
  refreshOrderUI();
  bumpFab();
  showToast(`🛒 ${pend.length} item(ns) adicionado(s) ao carrinho!`, true);
}

// ─── renderCart ──────────────────────────────────────
// Reconstrói o painel do carrinho, o título e o botão flutuante.
function renderCart() {
  const el    = document.getElementById('simCartItems');
  const total = document.getElementById('simCartTotal');
  const count = document.getElementById('simCartCount');
  const ftot  = document.getElementById('simCartFabTotal');
  const title = document.getElementById('simCartTitle');
  const lines = cartLines();

  const impCartAtStart = window.impGetCartData ? window.impGetCartData() : null;
  if (!lines.length && !(impCartAtStart && impCartAtStart.count)) {
    el.innerHTML = `<p class="sim-cart-empty">Carrinho vazio</p>`;
    total.textContent = '';
    title.textContent = '🛒 Carrinho';
    hideCart();                       // fecha o painel e esconde o botão 🛒
    return;
  }

  // ↓ Para mudar o visual dos itens do carrinho, edite o template abaixo
  el.innerHTML = lines.map(l => `
    <div class="sim-cart-item">
      <div class="sim-cart-item-info">
        <div class="sim-cart-item-name">${l.p.icon} ${l.p.full}</div>
        <div class="sim-cart-item-detail">${l.qty} un × ${fmt(l.unit)}</div>
      </div>
      <span class="sim-cart-item-price">${fmt(l.total)}</span>
      <button class="sim-cart-remove" onclick="cartRemove('${l.id}')" title="Remover do pedido">✕</button>
    </div>
  `).join('');
  const impCart = window.impGetCartData ? window.impGetCartData() : null;
  if (impCart && impCart.html) el.innerHTML += impCart.html;
  const emb = embalagemInfo();
  if (emb) el.innerHTML += `<div class="sim-cart-item"><div class="sim-cart-item-detail">🎁 ${emb.texto}</div></div>`;

  const t = cartTotal();
  total.textContent = `Total: ${fmt(t)}`;
  const combinedCount = lines.length + (impCart ? impCart.count : 0);
  title.textContent = `🛒 Carrinho (${combinedCount})`;
  if (count) count.textContent = combinedCount;
  if (ftot)  ftot.textContent  = fmt(t);
  updFab();
}

// ─── showCart / hideCart / toggleCart / updFab ───────
// O botão flutuante 🛒 aparece quando há itens e o painel está fechado.
function updFab() {
  const fab = document.getElementById('simCartFab');
  if (fab) fab.style.display = (simCart.length > 0 && !simCartVisible) ? 'block' : 'none';
}
function showCart() {
  if (!simCart.length) return;
  const panel = document.getElementById('simCartPanel');
  if (panel) { panel.style.display = 'flex'; simCartVisible = true; }
  updFab();
}
function hideCart() {
  const panel = document.getElementById('simCartPanel');
  if (panel) { panel.style.display = 'none'; simCartVisible = false; }
  updFab();
}
function toggleCart() {
  simCartVisible ? hideCart() : showCart();
}
// Dá uma "pulada" no 🛒 para o cliente perceber que o item entrou
function bumpFab() {
  const fab = document.getElementById('simCartFab');
  if (!fab) return;
  fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump');
}

// ─── simCartGoToPedido ───────────────────────────────
// Botão "Ver resumo do pedido" do carrinho: fecha o painel
// e rola até o módulo 03 (o resumo já mostra o carrinho).
function simCartGoToPedido() {
  hideCart();
  const r = document.getElementById('resumo');
  if (r) r.scrollIntoView({ behavior: 'smooth' });
}

// ─── limparTudo ──────────────────────────────────────
// Botão "Limpar pedido" do módulo 03.
// Zera: carrinho, quantidades dos cards, resumo e simulador.
// ↓ Para limpar SEM pedir confirmação, apague a linha do confirm().
function limparTudo() {
  const temAlgo = simCart.length
               || PRODUCTS.some(p => qty[p.id] > 0)
               || document.getElementById('simQty').value !== ''
               || document.getElementById('simBudget').value !== '';
  if (!temAlgo) { showToast('Tudo já está zerado.', true); return; }
  if (!confirm('Limpar tudo?\n\nO carrinho, o resumo, as quantidades e o simulador voltarão a zero.')) return;

  simCart = [];
  embalagem = null;
  document.querySelectorAll('input[name="embalagem"]').forEach(r => r.checked = false);
  if (window.impClearAll) window.impClearAll();
  clearGroupFilter();                                  // ↓ volta a mostrar todos os grupos
  PRODUCTS.forEach(p => setCardQty(p.id, 0));          // zera os cards (e some os botões/hints)

  document.getElementById('simQty').value    = '';     // zera o simulador
  document.getElementById('simBudget').value = '';
  document.getElementById('simRows').innerHTML = '';
  document.getElementById('simResults').style.display = 'none';
  document.getElementById('simFooter').style.display  = 'none';

  renderCart();                                        // carrinho vazio + fecha painel
  updSummary();

  const ini = document.getElementById('simulator');    // volta ao começo para um novo pedido
  if (ini) ini.scrollIntoView({ behavior: 'smooth' });
  showToast('🧹 Tudo zerado! Pode começar um novo pedido.', true);
}


// ═══════════════════════════════════════════════════════
// CONTADOR DE ENTREGA — startDeliveryTimer()
// ───────────────────────────────────────────────────────
// Regras de negócio:
//   • CUTOFF_HOUR = 16 → pedidos até 16h00 são entregues hoje
//   • Dias úteis: segunda (1) a sexta (5)
//   • Sábado/domingo: mostra próximo dia útil (segunda)
//   • Cores: verde >2h | amarelo ≤2h | vermelho = zerado/fora
//
// ↓ Para mudar o horário de corte: altere CUTOFF_HOUR
// ↓ Para mudar o fuso horário: altere a constante MANAUS_TZ no JS
// ═══════════════════════════════════════════════════════

const CUTOFF_HOUR    = 16;   // ← horário limite para entrega no dia (24h)
// ↓ Fuso horário de Manaus — não use offset manual pois
//   o navegador do cliente pode estar em outro fuso.
//   Usamos Intl.DateTimeFormat com timezone explícito.
const MANAUS_TZ = 'America/Manaus'; // ← fuso oficial de Manaus

// Nomes dos dias da semana em português

// Cores do timer conforme estado
// ↓ Para mudar as cores, edite os valores hex abaixo
const TIMER_COLORS = {
  green:  { hex: '#00ff88', rgb: '0,255,136'   }, // > 2 horas
  yellow: { hex: '#ffea00', rgb: '255,234,0'   }, // ≤ 2 horas
  red:    { hex: '#ff4455', rgb: '255,68,85'   }, // zerado / fora do prazo
};

// ─── getLocalNow ─────────────────────────────────────
// Retorna um objeto com hora/minuto/segundo/weekday
// corretos para o fuso de Manaus (America/Manaus),
// independente do fuso configurado no dispositivo do cliente.
function getLocalNow() {
  const now = new Date();
  // Intl.DateTimeFormat converte para o timezone correto
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: MANAUS_TZ,
    hour:     'numeric',
    minute:   'numeric',
    second:   'numeric',
    weekday:  'short',
    day:      'numeric',
    month:    'numeric',
    year:     'numeric',
    hour12:   false,
  }).formatToParts(now);

  // Monta objeto com os valores extraídos
  const get = type => parseInt(parts.find(p => p.type === type)?.value || '0');
  const weekdayStr = parts.find(p => p.type === 'weekday')?.value || '';

  // Mapeia abreviação pt-BR para índice 0=dom..6=sab
  const wdMap = {
    'dom':0,'seg':1,'ter':2,'qua':3,'qui':4,'sex':5,'sáb':6,'sab':6
  };
  const weekday = wdMap[weekdayStr.toLowerCase().replace('.','').substring(0,3)] ?? now.getDay();

  return {
    hour:    get('hour'),
    minute:  get('minute'),
    second:  get('second'),
    weekday,
    day:     get('day'),
    month:   get('month'),
    year:    get('year'),
  };
}

// ─── getNextDeliveryDate ──────────────────────────────
// Retorna a data do próximo dia útil como objeto Date
// ajustado para o fuso de Manaus.
function getNextDeliveryDate() {
  const d = new Date();
  // Avança até encontrar um dia útil (seg-sex)
  do {
    d.setDate(d.getDate() + 1);
    const wd = new Intl.DateTimeFormat('pt-BR', {
      timeZone: MANAUS_TZ, weekday: 'short'
    }).format(d).replace('.','').substring(0,3).toLowerCase();
    if (wd !== 'dom' && wd !== 'sáb' && wd !== 'sab') return d;
  } while (true);
}

// nextBusinessDay substituído por getNextDeliveryDate() — usa Intl.DateTimeFormat com fuso Manaus

// ─── applyTimerColor ─────────────────────────────────
// Aplica a cor no elemento da caixa do timer.
// Troca a CSS custom property --timer-color e --timer-rgb.
function applyTimerColor(box, colorKey) {
  const col = TIMER_COLORS[colorKey];
  box.style.setProperty('--timer-color', col.hex);
  box.style.setProperty('--timer-rgb',   col.rgb);
  // Atualiza borda lateral manualmente (CSS var não afeta border-left diretamente)
  box.style.borderLeftColor = col.hex;
}

// ─── startDeliveryTimer ──────────────────────────────
// Função principal. Atualiza o display a cada segundo.
// Chamada pelo INIT no carregamento da página.
function startDeliveryTimer() {
  const box   = document.getElementById('deliveryTimerBox');
  const icon  = document.getElementById('dtimerIcon');
  const label = document.getElementById('dtimerLabel');
  const value = document.getElementById('dtimerValue');
  const sub   = document.getElementById('dtimerSub');
  if (!box) return;

  function tick() {
    // getLocalNow() retorna objeto com valores de Manaus
    const now     = getLocalNow();
    const weekday = now.weekday;
    const hour    = now.hour;
    const minute  = now.minute;
    const second  = now.second;

    const isWeekend   = weekday === 0 || weekday === 6;
    const pastCutoff  = hour >= CUTOFF_HOUR;
    const isWorkday   = !isWeekend;

    if (isWorkday && !pastCutoff) {
      // ── Dia útil e ainda dentro do prazo ──────────────
      // Calcula segundos restantes até CUTOFF_HOUR:00:00
      const secsLeft = (CUTOFF_HOUR - hour - 1) * 3600
                     + (59 - minute) * 60
                     + (59 - second);

      const h = Math.floor(secsLeft / 3600);
      const m = Math.floor((secsLeft % 3600) / 60);
      const s = secsLeft % 60;
      const hStr = String(h).padStart(2, '0');
      const mStr = String(m).padStart(2, '0');
      const sStr = String(s).padStart(2, '0');

      // Escolhe cor: verde se > 2h, amarelo se ≤ 2h
      const colorKey = secsLeft > 7200 ? 'green' : 'yellow';
      applyTimerColor(box, colorKey);
      box.classList.remove('expired');

      icon.textContent  = secsLeft > 7200 ? '🟢' : '🟡';
      label.textContent = 'Próxima entrega em:';
      value.textContent = `${hStr}:${mStr}:${sStr}`;
      sub.textContent   = `Peça até as ${CUTOFF_HOUR}h para receber hoje!`;

    } else {
      // ── Fora do prazo: após 16h, sábado ou domingo ────
      // Calcula qual o próximo dia útil
      // Usa getNextDeliveryDate() que opera no fuso de Manaus
      const nextDay = getNextDeliveryDate();
      const nextParts = new Intl.DateTimeFormat('pt-BR', {
        timeZone: MANAUS_TZ,
        weekday: 'long', day: 'numeric', month: 'numeric'
      }).formatToParts(nextDay);
      const nomeDia   = nextParts.find(p => p.type === 'weekday')?.value || '';
      const diaNumero = parseInt(nextParts.find(p => p.type === 'day')?.value || '0');
      const mes       = parseInt(nextParts.find(p => p.type === 'month')?.value || '0');
      const dataStr   = `${String(diaNumero).padStart(2,'0')}/${String(mes).padStart(2,'0')}`;

      applyTimerColor(box, 'red');
      box.classList.add('expired');

      icon.textContent  = '🔴';
      label.textContent = isWeekend
        ? 'Final de semana — próxima entrega:'
        : 'Prazo de hoje encerrado — próxima entrega:';

      // Capitaliza o nome do dia (Intl retorna minúsculo em pt-BR)
      const nomeDiaCap = nomeDia.charAt(0).toUpperCase() + nomeDia.slice(1);
      value.textContent = nomeDiaCap;
      sub.textContent   = `Entrega em ${dataStr} · Pedido pode ser feito agora!`;
    }
  }

  tick(); // executa imediatamente ao carregar
  setInterval(tick, 1000); // atualiza a cada segundo
}


// ─── exportSimToWpp ──────────────────────────────────
// Lê os itens selecionados na tabela do simulador e
// monta uma mensagem formatada para o WhatsApp do Diego.
// ↓ Para mudar o número de destino: edite WPP_NUMBER abaixo
// ↓ buildSimText() monta o texto da simulação UMA vez só:
//   o WhatsApp e o "Copiar simulação" usam exatamente o mesmo texto.
function buildSimText() {
  const checkboxes = document.querySelectorAll('.sim-check:checked');
  if (!checkboxes.length) return null;

  const lines = ['*SIMULAÇÃO DE PEDIDO — CyberGraphix*', ''];
  let total = 0;
  checkboxes.forEach(chk => {
    const name  = chk.dataset.name;
    const qty   = chk.dataset.qty;
    const unit  = parseFloat(chk.dataset.unit);
    const sub   = parseFloat(chk.dataset.total);
    total += sub;
    lines.push(`• ${name}: ${qty} un × ${fmt(unit)} = *${fmt(sub)}*`);
  });

  lines.push('');
  lines.push(`*TOTAL ESTIMADO: ${fmt(total)}*`);
  lines.push('');
  lines.push('_Simulação gerada pelo site CyberGraphix Polaroides_');
  return lines.join('\n');
}

function exportSimToWpp() {
  const WPP_NUMBER = '5592994120494'; // ← número do Diego (com DDI/DDD)

  const txt = buildSimText();
  if (!txt) {
    showToast('⚠ Selecione ao menos um produto!');
    return;
  }

  const url = `https://wa.me/${WPP_NUMBER}?text=${encodeURIComponent(txt)}`;
  window.open(url, '_blank');
}

// ─── copiarSimulacao ─────────────────────────────────
// Botão "COPIAR SIMULAÇÃO" do simulador: copia o MESMO texto do WhatsApp.
function copiarSimulacao() {
  const txt = buildSimText();
  if (!txt) { showToast('⚠ Selecione ao menos um produto!'); return; }
  copyToClipboard(txt).then(ok =>
    ok ? showToast('📋 Simulação copiada!', true)
       : showToast('⚠ Não consegui copiar. Tente novamente.'));
}

// ─── ❄ NEVE + PISCA-PISCA de Natal ──────────────────
// ↓ Para mudar a quantidade de flocos, edite o 28 abaixo (0 = sem neve).
(function xmasFX(){
  const snow = document.getElementById('snow');
  if (snow) for (let i = 0; i < 28; i++) {
    const f = document.createElement('span');
    f.className = 'flake';
    f.textContent = i % 3 ? '❄' : '•';
    f.style.left = (Math.random() * 100) + 'vw';
    f.style.fontSize = (8 + Math.random() * 14) + 'px';
    f.style.animationDuration = (8 + Math.random() * 10) + 's';
    f.style.animationDelay = (-Math.random() * 14) + 's';
    snow.appendChild(f);
  }
  const L = document.getElementById('xmasLights');
  if (L) for (let i = 0; i < 24; i++) L.appendChild(document.createElement('i'));
})();

// ─── INIT ────────────────────────────────────────────
renderProducts();
renderChaveiros();
renderAbasExtras();
startDeliveryTimer(); // inicia o contador de entrega

// ─── POPUP DE INFORMAÇÕES ────────────────────────────────
// Exibido automaticamente na primeira visita e a cada nova
// sessão (não usa localStorage — aparece sempre ao carregar).
// Para desativar, comente a chamada openPopupOnLoad() acima.
function openPopupOnLoad() {
  // Usa DOMContentLoaded para garantir que o HTML do popup já foi carregado
  const show = () => {
    const el = document.getElementById('infoPopup');
    if (el) {
      el.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', show);
  } else {
    show();
  }
}

function closeInfoPopup() {
  const el = document.getElementById('infoPopup');
  if (el) {
    el.style.opacity = '0';
    el.style.transition = 'opacity .25s';
    setTimeout(() => {
      el.style.display = 'none';
      document.body.style.overflow = '';
    }, 250);
  }
}

// ═══════════════════════════════════════════════════════
// MENU DE NAVEGAÇÃO INTERNA — toggleNavMenu / closeNavMenu
//
// toggleNavMenu(event): abre ou fecha o dropdown ao clicar
//   no botão. O event.stopPropagation() impede que o clique
//   se propague para o document e feche imediatamente.
//
// closeNavMenu(): fecha o dropdown. Chamado pelo onclick
//   de cada link interno (para fechar após navegar).
//
// O listener no document fecha o dropdown ao clicar fora.
// ► NÃO altere os IDs navMenuWrap/navMenuDropdown — o JS
//   depende deles para encontrar os elementos corretos.
// ═══════════════════════════════════════════════════════
function toggleNavMenu(e) {
  e.stopPropagation(); // ← impede fechar imediatamente ao abrir
  const btn  = document.querySelector('.nav-menu-btn');
  const drop = document.getElementById('navMenuDropdown');
  if (!btn || !drop) return;
  const open = drop.classList.toggle('open');
  btn.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', open);
}

function closeNavMenu() {
  // Fecha o dropdown de navegação interna
  // Chamado pelo onclick de cada <a class="nav-menu-item">
  document.querySelector('.nav-menu-btn')?.classList.remove('open');
  document.getElementById('navMenuDropdown')?.classList.remove('open');
}

// Fecha o dropdown de navegação ao clicar fora dele
// ► Este listener trabalha junto com o listener do "Mais Sites"
//   — ambos ficam no document e verificam o elemento clicado
document.addEventListener('click', function(e) {
  const wrap = document.getElementById('navMenuWrap');
  if (wrap && !wrap.contains(e.target)) closeNavMenu();
});

// ─── MENU "MAIS SITES" ───────────────────────────────────
// Abre/fecha o dropdown ao clicar no botão.
// Fecha automaticamente ao clicar fora.
function toggleMaisSites(e) {
  e.stopPropagation();
  const btn  = document.querySelector('.mais-sites-btn');
  const drop = document.getElementById('maisSitesDropdown');
  const open = drop.classList.toggle('open');
  btn.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', open);
}

// Fecha ao clicar em qualquer lugar fora do menu
document.addEventListener('click', function(e) {
  const wrap = document.getElementById('maisSitesWrap');
  if (wrap && !wrap.contains(e.target)) {
    document.querySelector('.mais-sites-btn')?.classList.remove('open');
    document.getElementById('maisSitesDropdown')?.classList.remove('open');
  }
});

// Fecha o popup ao clicar fora da caixa
document.addEventListener('click', function(e) {
  const overlay = document.getElementById('infoPopup');
  if (overlay && e.target === overlay) closeInfoPopup();
});

// Abre popup ao carregar
openPopupOnLoad();
