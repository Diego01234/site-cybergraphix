
(function(){

// ══════════════════════════════════════════════
// DADOS DE PREÇO
// ══════════════════════════════════════════════
// ↓ TABELA CLIENTE COMUM — edite os valores aqui
const IMP_DEF = [
  { de:1,    ate:10,   frente:2.0,  fev:2.0,  frente_black:1.0,  fev_black:1.0 },
  { de:11,   ate:25,   frente:1.5,  fev:1.4,  frente_black:0.8,  fev_black:0.75 },
  { de:26,   ate:50,   frente:1.3,  fev:1.1,  frente_black:0.6,  fev_black:0.5 },
  { de:51,   ate:100,  frente:1.1,  fev:0.9,  frente_black:0.5,  fev_black:0.4 },
  { de:101,  ate:150,  frente:0.9,  fev:0.7,  frente_black:0.4,  fev_black:0.3 },
  { de:151,  ate:250,  frente:0.7,  fev:0.55, frente_black:0.3,  fev_black:0.22 },
  { de:251,  ate:500,  frente:0.55, fev:0.45, frente_black:0.25, fev_black:0.19 },
  { de:501,  ate:999,  frente:0.45, fev:0.35, frente_black:0.22, fev_black:0.16 },
  { de:1000, ate:null, frente:0.35, fev:0.3,  frente_black:0.18, fev_black:0.14 },
];
// ↓ ENCADERNAÇÃO — faixas por FOLHAS FÍSICAS (perfuração + espiral + capa + fundo)
const ENC_DEF = [
  { de:1,   ate:100,  preco:10 },
  { de:101, ate:200,  preco:16 },
  { de:201, ate:300,  preco:22 },
  { de:301, ate:400,  preco:29 },
  { de:401, ate:null, preco:35 },
];
// ↓ TABELA UNIVERSITÁRIO — edite os valores aqui.
//   Só vale a partir de UNIV_MIN páginas; abaixo disso a calculadora usa a tabela de cliente comum
//   (antes a faixa 1–19 do universitário cobrava R$ 2,00 e ficava MAIS CARA que a do cliente comum).
const UNIV_MIN = 20;
const IMP_UNIV = [
  { de:20,   ate:25,   frente:1.20, fev:1.00, frente_black:0.60, fev_black:0.50 },
  { de:26,   ate:50,   frente:1.00, fev:0.85, frente_black:0.50, fev_black:0.40 },
  { de:51,   ate:100,  frente:0.80, fev:0.65, frente_black:0.40, fev_black:0.32 },
  { de:101,  ate:150,  frente:0.65, fev:0.50, frente_black:0.32, fev_black:0.25 },
  { de:151,  ate:250,  frente:0.55, fev:0.40, frente_black:0.27, fev_black:0.21 },
  { de:251,  ate:500,  frente:0.45, fev:0.35, frente_black:0.23, fev_black:0.18 },
  { de:501,  ate:999,  frente:0.35, fev:0.28, frente_black:0.20, fev_black:0.15 },
  { de:1000, ate:null, frente:0.30, fev:0.25, frente_black:0.18, fev_black:0.14 },
];
// ↓ Número do WhatsApp que recebe os pedidos (DDI + DDD + número)
const WPP_NUMBER = '5592994120494';

// ↓ Tipos de impressão (ordem = ordem dos cards na tela)
const TIPOS = [
  { key:'frente',       nome:'Somente Frente', sub:'Colorida', cor:'color' },
  { key:'fev',          nome:'Frente e Verso', sub:'Colorida', cor:'color' },
  { key:'frente_black', nome:'Somente Frente', sub:'Preto e Branco', cor:'pb' },
  { key:'fev_black',    nome:'Frente e Verso', sub:'Preto e Branco', cor:'pb' },
];

// ══════════════════════════════════════════════
// ESTADO
// ══════════════════════════════════════════════
let tipoSel  = 'frente';
let encOn    = false;
let modoUniv = false;   // false = cliente comum · true = universitário
let cart     = [];      // [{ key, tipo, qty, univ, enc }] — preço é recalculado pelas tabelas
let cartVisible = false;

// ══════════════════════════════════════════════
// HELPERS DE PREÇO
// ══════════════════════════════════════════════
function brl(v){
  if(!v&&v!==0)return '—';
  return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
}
function isFev(t){return t==='fev'||t==='fev_black';}
function pagToFolhas(pags,t){return isFev(t)?Math.ceil(pags/2):pags;}
function rangeTxt(t){return t.de+(t.ate?'–'+t.ate:'+');}
function tipoInfo(k){return TIPOS.find(t=>t.key===k);}
function univAplica(qty,univ){return univ && qty>=UNIV_MIN;}
function tierOf(table,n){let m=table[0];for(const t of table){if(n>=t.de)m=t;}return m;}
function getTierImp(qty,univ){return tierOf(univAplica(qty,univ)?IMP_UNIV:IMP_DEF,qty);}
function getTierEnc(folhas){return tierOf(ENC_DEF,folhas);}

// Calcula tudo de um item (impressão + encadernação opcional)
function compute(tipo,qty,univ,enc){
  const univAp = univAplica(qty,univ);
  const tier   = getTierImp(qty,univ);
  const unit   = tier[tipo];
  const totalImp = unit*qty;
  let folhas=0, encPreco=0, encTier=null;
  if(enc){
    folhas  = pagToFolhas(qty,tipo);
    encTier = getTierEnc(folhas);
    encPreco= encTier.preco;
  }
  return {tier,unit,totalImp,folhas,encPreco,encTier,univAp,total:totalImp+encPreco};
}
function describe(it){
  const info=tipoInfo(it.tipo), c=compute(it.tipo,it.qty,it.univ,it.enc);
  let desc=`Impressão ${info.nome} ${info.sub} — ${it.qty} pág`;
  if(c.univAp)desc+=' (Universitário)';
  if(it.enc)desc+=' + Encadernação';
  return {...c,desc};
}

// ══════════════════════════════════════════════
// TABELAS (módulo 02)
// ══════════════════════════════════════════════
function renderTables(){
  const row=(r,cls)=>`<tr data-de="${r.de}"><td>${rangeTxt(r)}</td>
    <td class="${cls}">${brl(r.frente)}</td><td class="${cls}">${brl(r.fev)}</td>
    <td class="${cls}">${brl(r.frente_black)}</td><td class="${cls}">${brl(r.fev_black)}</td></tr>`;
  document.getElementById('imp-tbodyImp').innerHTML     = IMP_DEF.map(r=>row(r,'ptag')).join('');
  document.getElementById('imp-tbodyImpUniv').innerHTML = IMP_UNIV.map(r=>row(r,'ptag-purp')).join('');
  document.getElementById('imp-tbodyEnc').innerHTML     = ENC_DEF.map(r=>`<tr data-de="${r.de}"><td>${rangeTxt(r)}</td><td class="ptag-mag">${brl(r.preco)}</td></tr>`).join('');
}
// Destaca na tabela a faixa que a calculadora está usando
function markRow(tbodyId,de){
  document.querySelectorAll('#'+tbodyId+' tr').forEach(tr=>tr.classList.toggle('active-row',de!==null&&+tr.dataset.de===de));
}

// ↓ MOSTRAR / OCULTAR TABELAS (módulo 02). Passe true para só abrir (usado pelo menu).
let tabelasMontadas=false;
function toggleTables(forceOpen){
  const body=document.getElementById('imp-tablesBody'), btn=document.getElementById('imp-btnTables');
  const abrir = forceOpen===true ? true : !body.classList.contains('show');
  if(abrir&&!tabelasMontadas){renderTables();tabelasMontadas=true;calcImp();}   // monta na 1ª abertura
  body.classList.toggle('show',abrir);
  btn.classList.toggle('open',abrir);
  btn.setAttribute('aria-expanded',abrir);
  btn.textContent=abrir?'▲ OCULTAR TABELAS DE PREÇOS':'▼ MOSTRAR TABELAS DE PREÇOS';
}

// ══════════════════════════════════════════════
// CARDS DE TIPO (gerados uma vez)
// ══════════════════════════════════════════════
function renderCards(){
  document.getElementById('imp-priceCards').innerHTML = TIPOS.map((t,i)=>`
    <div class="pcard-wrap ${t.cor}">
      <label class="pcard" id="pcard-${t.key}">
        <input type="radio" name="tipoImp" value="${t.key}" ${i===0?'checked':''} onchange="selTipo('${t.key}')">
        <div class="pcard-inner">
          <div class="pcard-info">
            <div class="pcard-name">${t.nome}</div>
            <span class="cor-tag ${t.cor}">${t.sub}</span>
            <div class="pcard-enc-line" id="enc-line-${t.key}"></div>
          </div>
          <div class="pcard-prices">
            <div class="pcard-unit" id="u-${t.key}">—</div>
            <div class="pcard-total" id="t-${t.key}">—</div>
            <div class="pcard-per" id="per-${t.key}">por pág &nbsp;/&nbsp; total</div>
          </div>
        </div>
      </label>
      <!-- ↓ BOTÕES DO CARD: adicionar ao carrinho + enviar só este item -->
      <div class="pcard-actions">
        <button class="cart-item-btn" id="ab-${t.key}" onclick="cartAdd('${t.key}')">🛒 ADICIONAR ESSE ITEM AO CARRINHO</button>
        <button class="send-item-btn" onclick="sendItemWpp('${t.key}')">📲 ENVIAR ESSE ITEM</button>
      </div>
    </div>`).join('');
}

// ══════════════════════════════════════════════
// CONTROLES
// ══════════════════════════════════════════════
function getQty(){return Math.max(1,parseInt(document.getElementById('imp-impQty').value)||1);}
function chQty(delta){
  const el=document.getElementById('imp-impQty');
  el.value=Math.max(1,getQty()+delta);
  calcImp();
}
function selTipo(t){tipoSel=t;calcImp();}
function setModo(modo){
  modoUniv=(modo==='univ');
  document.getElementById('imp-btnComum').classList.toggle('active',!modoUniv);
  document.getElementById('imp-btnUniv').classList.toggle('active',modoUniv);
  document.getElementById('imp-univBanner').classList.toggle('show',modoUniv);
  calcImp();
}
function setEncMode(on){
  encOn=on;
  document.getElementById('imp-encModeOff').classList.toggle('active',!on);
  document.getElementById('imp-encModeOn').classList.toggle('active',on);
  calcImp();
}

// ══════════════════════════════════════════════
// CALCULADORA — atualiza os 4 cards
// ══════════════════════════════════════════════
function calcImp(){
  const qty=getQty();
  const tier=getTierImp(qty,modoUniv);

  TIPOS.forEach(({key:t})=>{
    const c=compute(t,qty,modoUniv,encOn);
    document.getElementById('u-'+t).textContent=brl(c.unit);
    const encLine=document.getElementById('enc-line-'+t);
    if(encOn){
      document.getElementById('t-'+t).textContent=brl(c.total);
      document.getElementById('per-'+t).textContent='imp. + encad.';
      encLine.classList.add('show');
      encLine.textContent=isFev(t)?`📎 ${brl(c.encPreco)} · ${c.folhas}fls (${qty}pág÷2)`:`📎 ${brl(c.encPreco)} · ${c.folhas}fls`;
    }else{
      document.getElementById('t-'+t).textContent=brl(c.totalImp);
      document.getElementById('per-'+t).innerHTML='por pág &nbsp;/&nbsp; total';
      encLine.classList.remove('show');encLine.textContent='';
    }
    updCardBtn(t);
  });

  // faixa aplicada
  const ap=univAplica(qty,modoUniv);
  const line=document.getElementById('imp-impTierLine'),chip=document.getElementById('imp-impTierChip');
  line.style.display='block';
  chip.textContent=(ap?'🎓 ':'')+rangeTxt(tier)+' páginas'+(ap?' (universitário)':'');
  chip.style.color=ap?'#c07fff':'var(--grn)';
  document.getElementById('imp-univBelow').classList.toggle('show',modoUniv&&!ap);

  // destaca as faixas nas tabelas
  markRow('imp-tbodyImp',ap?null:tier.de);
  markRow('imp-tbodyImpUniv',ap?tier.de:null);
  markRow('imp-tbodyEnc',encOn?getTierEnc(pagToFolhas(qty,tipoSel)).de:null);
}

// Texto do botão "carrinho" de cada card: adicionar · atualizar · já está
function updCardBtn(t){
  const b=document.getElementById('ab-'+t);if(!b)return;
  const key=cartKey(t,modoUniv,encOn), it=cart.find(i=>i.key===key), qty=getQty();
  b.classList.remove('in-cart','update');
  if(!it){b.textContent='🛒 ADICIONAR ESSE ITEM AO CARRINHO';}
  else if(it.qty===qty){b.textContent='✓ NO CARRINHO ▸ VER';b.classList.add('in-cart');}
  else{b.textContent=`🔄 ATUALIZAR NO CARRINHO (${it.qty} → ${qty} pág)`;b.classList.add('update');}
}

// ══════════════════════════════════════════════
// CARRINHO
// ══════════════════════════════════════════════
function cartKey(tipo,univ,enc){return `${tipo}|${univ?1:0}|${enc?1:0}`;}

function cartAdd(tipo){
  const qty=getQty(), key=cartKey(tipo,modoUniv,encOn), idx=cart.findIndex(i=>i.key===key);
  if(idx>=0&&cart[idx].qty===qty){showCart();return;}          // já está igual: só abre o carrinho
  const item={key,tipo,qty,univ:modoUniv,enc:encOn};
  if(idx>=0){cart[idx]=item;toast('🔄 Item atualizado no carrinho!',true);}
  else{cart.push(item);toast('🛒 Item no carrinho!',true);}
  renderCart();bumpFab();calcImp();if(window.renderCart)window.renderCart();
}
function cartRemove(key){
  cart=cart.filter(i=>i.key!==key);
  renderCart();calcImp();if(window.renderCart)window.renderCart();
  toast('🗑 Item removido');
}
function clearCart(){
  if(!cart.length)return;
  if(!confirm('Limpar todo o carrinho?'))return;
  cart=[];renderCart();calcImp();if(window.renderCart)window.renderCart();
  toast('🧹 Carrinho limpo!',true);
}
function cartTotal(){return cart.reduce((s,i)=>s+describe(i).total,0);}

function renderCart(){
  const el=document.getElementById('imp-simCartItems');
  if(!cart.length){
    el.innerHTML='<p class="sim-cart-empty">Carrinho vazio</p>';
    document.getElementById('imp-simCartTotal').textContent='';
    document.getElementById('imp-simCartTitle').textContent='🛒 Carrinho';
    hideCart();return;
  }
  el.innerHTML=cart.map(it=>{
    const d=describe(it), info=tipoInfo(it.tipo);
    const detail=`${it.qty} pág × ${brl(d.unit)} = ${brl(d.totalImp)}`+(it.enc?`<br>📎 Encad. ${d.folhas} fls: ${brl(d.encPreco)}`:'');
    return `<div class="sim-cart-item">
      <div class="sim-cart-item-info">
        <div class="sim-cart-item-name">${d.univAp?'🎓 ':''}${info.nome} · ${info.sub}</div>
        <div class="sim-cart-item-detail">${detail}</div>
      </div>
      <span class="sim-cart-item-price">${brl(d.total)}</span>
      <button class="sim-cart-remove" onclick="cartRemove('${it.key}')" title="Remover do carrinho">✕</button>
    </div>`;
  }).join('');
  const t=cartTotal();
  document.getElementById('imp-simCartTotal').textContent='Total: '+brl(t);
  document.getElementById('imp-simCartTitle').textContent=`🛒 Carrinho (${cart.length})`;
  document.getElementById('imp-simCartCount').textContent=cart.length;
  document.getElementById('imp-simCartFabTotal').textContent=brl(t);
  updFab();
}
function updFab(){
  const fab=document.getElementById('simCartFab');
  fab.style.display=(cart.length>0&&!cartVisible)?'block':'none';
}
function showCart(){
  if(!cart.length)return;
  document.getElementById('simCartPanel').style.display='flex';
  cartVisible=true;updFab();
}
function hideCart(){
  document.getElementById('simCartPanel').style.display='none';
  cartVisible=false;updFab();
}
function toggleCart(){cartVisible?hideCart():showCart();}
function bumpFab(){
  const fab=document.getElementById('simCartFab');
  fab.classList.remove('bump');void fab.offsetWidth;fab.classList.add('bump');
}

// ══════════════════════════════════════════════
// WHATSAPP
// ══════════════════════════════════════════════
function openWpp(msg){window.open(`https://wa.me/${WPP_NUMBER}?text=${encodeURIComponent(msg)}`,'_blank');}

// Monta as linhas de uma lista de itens
function itemLines(list){
  let grand=0,out=[];
  list.forEach((it,i)=>{
    const d=describe(it);grand+=d.total;
    out.push(`*${i+1}.* ${d.desc}`);
    out.push(`   ${it.qty} pág × ${brl(d.unit)} = *${brl(d.totalImp)}*`);
    if(it.enc){
      const nota=isFev(it.tipo)?` (${it.qty}pág÷2=${d.folhas}fls)`:` (${d.folhas}fls)`;
      out.push(`   Encadernação${nota}: *${brl(d.encPreco)}*`);
      out.push(`   Subtotal: *${brl(d.total)}*`);
    }
    out.push('');
  });
  return {lines:out,grand};
}
function pedidoMsg(list){
  const {lines,grand}=itemLines(list);
  return ['*PEDIDO - Cyber Graphix*','','*ITENS:*',...lines,`*TOTAL FINAL: ${brl(grand)}*`,'',
    '📄 Vou enviar o arquivo PDF por aqui.','','_Pedido via Cyber Graphix (Impressão & Encadernação)_'].join('\n');
}
// Carrinho inteiro
function sendWpp(){
  if(!cart.length){toast('⚠ Carrinho vazio!');return;}
  openWpp(pedidoMsg(cart));
  toast('✓ PEDIDO ENVIADO!',true);
}
// Só o item do card clicado (usa as opções que estão na tela agora)
function sendItemWpp(tipo){
  openWpp(pedidoMsg([{key:cartKey(tipo,modoUniv,encOn),tipo,qty:getQty(),univ:modoUniv,enc:encOn}]));
  toast('✓ ITEM ENVIADO!',true);
}
// Os 4 tipos lado a lado (simulação completa)
function exportSimulacao(){
  const qty=getQty(), tier=getTierImp(qty,modoUniv), ap=univAplica(qty,modoUniv);
  const nomes=['1 - Somente Frente Colorida','2 - Frente e Verso Colorida','3 - Somente Frente P&B','4 - Frente e Verso P&B'];
  let msg=`*SIMULAÇÃO DE PREÇOS — ${qty} páginas*\n`;
  msg+=`👤 Modalidade: ${ap?'🎓 Universitário':'Cliente Comum'}\n`;
  msg+=`Faixa: ${rangeTxt(tier)} páginas\n`;
  msg+='━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
  TIPOS.forEach((t,i)=>{
    const c=compute(t.key,qty,modoUniv,encOn);
    msg+=`*${nomes[i]}*\n   ${qty} pág × ${brl(c.unit)} = *${brl(c.totalImp)}*\n`;
    if(encOn){
      const info=isFev(t.key)?` (${qty}pág÷2=${c.folhas}fls)`:` (${c.folhas}fls)`;
      msg+=`Encadernação${info}: *${brl(c.encPreco)}*\nTotal: *${brl(c.total)}*\n`;
    }
    msg+='\n';
  });
  msg+='━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n_Simulação gerada pelo site Cyber Graphix_';
  openWpp(msg);
}

// ══════════════════════════════════════════════
// MENU DE NAVEGAÇÃO (stopPropagation evita fechar na hora de abrir)
// ══════════════════════════════════════════════
function toggleNavMenu(e){
  e.stopPropagation();
  const btn=document.querySelector('.nav-menu-btn'), drop=document.getElementById('navMenuDropdown');
  const open=drop.classList.toggle('open');
  btn.classList.toggle('open',open);
  btn.setAttribute('aria-expanded',open);
}
function closeNavMenu(){
  document.querySelector('.nav-menu-btn')?.classList.remove('open');
  document.getElementById('navMenuDropdown')?.classList.remove('open');
}
document.addEventListener('click',e=>{
  const wrap=document.getElementById('navMenuWrap');
  if(wrap&&!wrap.contains(e.target))closeNavMenu();
});

// ↓ MENU "MAIS SITES" (nav esquerdo) — abre/fecha e fecha ao clicar fora
function toggleMaisSites(e){
  e.stopPropagation();
  const btn=document.querySelector('.mais-sites-btn'), drop=document.getElementById('maisSitesDropdown');
  const open=drop.classList.toggle('open');
  btn.classList.toggle('open',open);
  btn.setAttribute('aria-expanded',open);
}
document.addEventListener('click',e=>{
  const wrap=document.getElementById('maisSitesWrap');
  if(wrap&&!wrap.contains(e.target)){
    document.querySelector('.mais-sites-btn')?.classList.remove('open');
    document.getElementById('maisSitesDropdown')?.classList.remove('open');
  }
});

// ══════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════
function toast(msg,ok=false){
  const t=document.getElementById('toast');
  t.textContent=msg;
  t.className='toast'+(ok?' ok':'');
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2800);
}
window.addEventListener('scroll',()=>{
  document.getElementById('scrollTop').classList.toggle('show',scrollY>380);
});

// ══════════════════════════════════════════════
// INIT
// ══════════════════════════════════════════════
// ↓ As tabelas NÃO são montadas ao carregar — só quando o cliente toca em "Mostrar tabelas"
renderCards();
calcImp();

window.imp_calcImp = calcImp;
window.imp_chQty = chQty;
window.imp_exportSimulacao = exportSimulacao;
window.imp_setEncMode = setEncMode;
window.imp_setModo = setModo;
window.imp_toggleTables = toggleTables;
// Carrinho único: os itens de impressão passam a aparecer no carrinho principal Cyber Graphix.
window.impGetCartData = function(){
  const html = cart.map(it => {
    const d=describe(it), info=tipoInfo(it.tipo);
    const detail=`${it.qty} pág × ${brl(d.unit)} = ${brl(d.totalImp)}`+(it.enc?` · Encad. ${d.folhas} fls: ${brl(d.encPreco)}`:'');
    return `<div class="sim-cart-item"><div class="sim-cart-item-info"><div class="sim-cart-item-name">🖨️ ${info.nome} · ${info.sub}${d.univAp?' · Universitário':''}</div><div class="sim-cart-item-detail">${detail}</div></div><span class="sim-cart-item-price">${brl(d.total)}</span><button class="sim-cart-remove" onclick="imp_cartRemove('${it.key}')" title="Remover do pedido">✕</button></div>`;
  }).join('');
  const messageLines=[]; cart.forEach((it,i)=>{const d=describe(it);messageLines.push(`- ${d.desc}: ${it.qty} pág × ${brl(d.unit)} = *${brl(d.totalImp)}*`);if(it.enc)messageLines.push(`  Encadernação (${d.folhas} folhas): *${brl(d.encPreco)}*`);});
  return {html,total:cartTotal(),count:cart.length,messageLines};
};
// Expor ações do carrinho de impressão para os botões renderizados no carrinho principal.
window.imp_cartRemove = function(key){ cartRemove(key); if(window.renderCart) window.renderCart(); };
window.impClearAll = function(){ cart=[]; renderCart(); calcImp(); };
showCart = function(){ if(window.showCart) window.showCart(); };
hideCart = function(){};
toggleCart = function(){ if(window.toggleCart) window.toggleCart(); };
bumpFab = function(){ if(window.bumpFab) window.bumpFab(); };
if(window.renderCart) window.renderCart();
})();
