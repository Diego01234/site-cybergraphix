// PRODUTOS, PREÇOS, PROMOÇÕES E ABAS DO CATÁLOGO
// ═══ ABAS NOVAS: acrescente uma linha e use o mesmo id em "group:" no produto ═══
// Exemplo:  { id:'canecas', titulo:'Canecas', icone:'☕' },
const ABAS_EXTRAS = [
];

// ═══════════════════════════════════════════════════════
// DEFAULT_PRICING — tabela de preços por produto
// ───────────────────────────────────────────────────────
// Para alterar preços: edite o valor "u" de cada faixa.
//
// ► QUANTIDADE MÍNIMA DO SIMULADOR (módulo 01):
//   O mínimo de cada produto é o "q" da PRIMEIRA faixa.
//   Exemplo: Pequena começa em {q:16, ...} → mínimo = 16 un
//   Para mudar o mínimo: altere o "q" da primeira linha
//   de cada produto abaixo.
//
// ► QUANTIDADE MÍNIMA DA CALCULADORA (módulo 02):
//   Definida no array PRODUCTS mais abaixo, campo "min".
//   Ambos devem ser iguais para consistência.
// ═══════════════════════════════════════════════════════
const DEFAULT_PRICING = {
  // ════════════════════════════════════════════════════
  // TABELAS DE PREÇO — Desconto Progressivo
  // ─── Pequena: Polaroide Pequena 5×7cm ─────────────────────
  Pequena: [
  	{q:10, u:1.50},
    {q:16, u:0.94},
    {q:32, u:0.82},
    {q:48, u:0.73},
    {q:64, u:0.71},
    {q:80, u:0.69},
    {q:96, u:0.68},
  
  ],

  // ─── MÉDIA: Polaroide Média 6×8,6cm ─────────────────
  media: [
   {q:6, u: 2.00},  
   {q:9, u: 1.34},
    {q:18, u: 1.12},
    {q:27, u: 1},
    {q:36, u: 0.89},
  ],

  // ─── GRANDE: 7×10cm ───────────────────────
  grande: [
  {q:4, u: 2.50},		
  {q:8, u: 1.88},
  {q:16, u: 1.63},
  {q:24, u: 1.34},
  {q:32, u: 1.32},
  ],

  // ─── PERSONALIZADA: 6,5×9cm ─────────────────────────
  personalizada: [
  	 {q:4, u: 2.50},
     {q:9, u: 1.67}, 
     {q:18, u: 1.12}, 
     {q:36, u: 1},     
  ],

  // ─── TIRINHAS — preço fixo por unidade ──────────────
    tp: [{q:1, u:5.00}],   

  // ─── Fotos 10x15 cm ─────────────────────────
    foto10x15: [
      {q:1,   u:4.0},
      {q:6,   u:3.5},
      {q:9,   u:3.12},
      {q:12,  u:3.00},
      {q:15,  u:2.8},
      {q:18,  u:2.78},
      {q:21,  u:2.6},
      {q:24,  u:2.59},
      {q:27,  u:2.52},
    ],

     // ─── Chaveiros Retangular 3x4 cm ─────────────────────────
    chaveiros: [
      {q:1,   u:9.0},
      {q:10,  u:7.0},
      {q:20,  u:6.0},
      {q:50,  u:5.0},
    ],

     quadro10x15: [
      {q:1,   u:29},
    ],

    quadro15x21: [
      {q:1,   u:32},
    ],
    quadro20x30: [
      {q:1,   u:42},
    ],

    photocards: [
      {q:4,   u:2.0},
      {q:10,   u:1.80},
      {q:20,   u:1.60},
      {q:30,  u:1.30},
      {q:50,  u:1.0},
      {q:100,  u:0.90},
    ],
};

// ↓ CHAVEIROS NOVOS — preço fixo por unidade (o 3x4 retangular continua em "chaveiros", acima)
Object.assign(DEFAULT_PRICING, {
  kc_coracao:[{q:1,u:12}],
  kc_spotify:[{q:1,u:15}],
  kc_spotify2:[{q:1,u:24}],
  kc_dupla:[{q:1,u:20}],
  kc_photocard:[{q:1,u:8}],
  kc_polaG:[{q:1,u:8}],
  kc_polaP:[{q:1,u:8}],
  kc_casal:[{q:1,u:24}],
  kc_flork:[{q:1,u:18}],
  kc_dono:[{q:1,u:15}],
});

const GROUPS = [
  { id:'polaroides', title:'POLAROIDES',   icon:'📷', color:'var(--cyan)' },
  { id:'quadros',    title:'QUADROS',      icon:'🖼️', color:'var(--mag)'  },
  { id:'outros',     title:'OUTROS ITENS', icon:'✨', color:'var(--yel)'  },
];

// ═══════════════════════════════════════════════════════
// PRODUCTS — lista de produtos exibidos na calculadora
// ───────────────────────────────────────────────────────
// Campos de cada produto:
//   id:   chave interna (não altere)
//   name: nome curto exibido no card
//   full: nome completo no resumo/WhatsApp
//   size: dimensão exibida no card
//   icon: emoji do card
//   min:  ► QUANTIDADE MÍNIMA DA CALCULADORA (módulo 02)
//            Altere aqui para mudar o mínimo do card.
//            Mantenha igual ao "q" da 1ª faixa do DEFAULT_PRICING.
//   group: ► GRUPO (subgrupo do módulo 02) em que o card aparece.
//            Use um dos ids de GROUPS (acima): 'polaroides' | 'quadros' | 'outros'
//   tk:   chave que liga este produto à tabela de preços
// ═══════════════════════════════════════════════════════
const PRODUCTS = [
  {id:'Pequena',    name:'POLAROIDE PEQUENA',            full:'Polaroide Pequena',            size:'5×7cm · foto 4,2×5cm',      icon:'📷',group:'polaroides', tk:'Pequena',         min:10},
  {id:'media',   name:'POLAROIDE MÉDIA',           full:'Polaroide Média',           size:'6×8,6cm · foto 5,1×6,2cm',  icon:'🖼️',group:'polaroides', tk:'media',        min:6 },
  {id:'grande',  name:'POLAROIDE GRANDE',         full:'Polaroide Grande',         size:'7×10cm · foto 6×7cm',        icon:'✨',group:'polaroides', tk:'grande',       min:4 },

  {id:'custom',  name:'POLAROIDE PERSONALIZADA',   full:'Polaroide Personalizada',   size:'6,5×9cm · foto 5,6×6,4cm',  icon:'🎨',group:'polaroides', tk:'personalizada',min:4 },
  
  {id:'tp',      name:'POLAROIDE TIRINHA',  full:'Tirinhas — Polaroide 6×20cm', size:'6×20cm',                    icon:'📸',group:'polaroides', tk:'tp',           min:1 },

 {id:'photocards',      name:'PHOTOCARDS',  full:'photocards', size:'5,5×8,5cm',                    icon:'📸',group:'outros', tk:'photocards',           min:4 },

  {id:'foto10x15',      name:'FOTO 10X15',  full:'Fotos 10x15 cm', size:'10×15cm',                    icon:'🖼️',group:'outros', tk:'foto10x15',           min:1},

  // ↓ CHAVEIROS (guia própria). sec: 'C' = personalizados · 'P' = plastificados
  {id:'chaveiros', name:'RETANGULAR 3X4', full:'Chaveiro Retangular 3x4', size:'3x4cm', desc:'Chaveiro com a sua foto.', sec:'C', icon:'🔑', group:'chaveiros', tk:'chaveiros', min:1},
  {id:'kc_coracao', name:'CORAÇÃO 3X4', full:'Chaveiro Coração 3x4', size:'3x4', desc:'Formato de coração com a sua foto.', sec:'C', icon:'🔑', group:'chaveiros', tk:'kc_coracao', min:1},
  {id:'kc_spotify', name:'SPOTIFY', full:'Chaveiro Spotify', size:'1 chaveiro', desc:'Sua foto com a música escolhida.', sec:'C', icon:'🔑', group:'chaveiros', tk:'kc_spotify', min:1},
  {id:'kc_spotify2', name:'SPOTIFY DUPLA', full:'Chaveiro Spotify Dupla', size:'2 chaveiros', desc:'Par de chaveiros no estilo Spotify.', sec:'C', icon:'🔑', group:'chaveiros', tk:'kc_spotify2', min:1},
  {id:'kc_dupla', name:'DUPLA (METADINHAS)', full:'Chaveiro Dupla (metadinhas)', size:'2 chaveiros 3x4', desc:'Diversos temas para casais e amigos. Acompanha card com frase do tema.', sec:'C', icon:'🔑', group:'chaveiros', tk:'kc_dupla', min:1},
  {id:'kc_casal', name:'COMBO CASAL', full:'Chaveiro Combo Casal', size:'combo', desc:'Par de chaveiros para casal.', sec:'C', icon:'🔑', group:'chaveiros', tk:'kc_casal', min:1},
  {id:'kc_flork', name:'FRASE FLORK', full:'Chaveiro Frase Flork', size:'1 chaveiro', desc:'Chaveiro com frase no tema Flork.', sec:'C', icon:'🔑', group:'chaveiros', tk:'kc_flork', min:1},
  {id:'kc_dono', name:'DONO(A) DO MEU CORAÇÃO', full:'Chaveiro Dono(a) do Meu Coração', size:'1 chaveiro', desc:'Tema Dono(a) do Meu Coração.', sec:'C', icon:'🔑', group:'chaveiros', tk:'kc_dono', min:1},
  {id:'kc_photocard', name:'PHOTOCARD (PLASTIFICADO)', full:'Chaveiro Photocard (plastificado)', size:'plastificado', desc:'Photocard em formato de chaveiro.', sec:'P', icon:'🔑', group:'chaveiros', tk:'kc_photocard', min:1},
  {id:'kc_polaG', name:'1 POLAROIDE GRANDE (PLASTIFICADO)', full:'Chaveiro 1 Polaroide Grande (plastificado)', size:'1 polaroide grande', desc:'Chaveiro com uma polaroide grande.', sec:'P', icon:'🔑', group:'chaveiros', tk:'kc_polaG', min:1},
  {id:'kc_polaP', name:'2 POLAROIDES PEQUENAS (PLASTIFICADO)', full:'Chaveiro 2 Polaroides Pequenas (plastificado)', size:'2 polaroides pequenas', desc:'Chaveiro com duas polaroides pequenas.', sec:'P', icon:'🔑', group:'chaveiros', tk:'kc_polaP', min:1},

  {id:'quadro10x15',      name:'QUADRO 10X15 - A6',  full:'Quadro 10x15 - A6', size:'10x15cm',                    icon:'🖼️',group:'quadros', tk:'quadro10x15',           min:1},
  {id:'quadro15x21',      name:'QUADRO 15X21 - A5',  full:'Quadro 15x21 - A5', size:'15x21cm',                    icon:'🖼️',group:'quadros', tk:'quadro15x21',           min:1},
  {id:'quadro20x30',      name:'QUADRO 20X30 - A4',  full:'Quadro 20X30 - A4', size:'20x30cm',                    icon:'🖼️',group:'quadros', tk:'quadro20x30',           min:1},
];

// ═══════════════════════════════════════════════════════
// 🎄 PROMO NATAL — preços "DE" (antigo) dos produtos
// ───────────────────────────────────────────────────────
// ↓ AQUI você coloca o valor ANTIGO ("DE") de cada item.
//   O valor "POR" é SEMPRE o preço atual da tabela DEFAULT_PRICING
//   (para o selo nunca divergir do que é cobrado). Se o produto tiver
//   desconto progressivo, o selo mostra "a partir de" (1ª faixa).
//   Item com null = sem selo de promoção (continua normal).
// Exemplo: quadro10x15 era 39,00 e agora é 29,00 (preço da tabela).
// ═══════════════════════════════════════════════════════
const PROMO_NATAL = {
  // ↓ POLAROIDES (preço antigo por unidade, na 1ª faixa)
  Pequena:     null,   // ← ex: 1.10
  media:       null,   // ← ex: 1.50
  grande:      null,   // ← ex: 2.10
  custom:      null,   // ← ex: 1.90
  tp:          7.00,   // ← ex: 6.00
  // ↓ OUTROS ITENS
  photocards:  null,   // ← ex: 2.50
  foto10x15:   5.00,   // ← ex: 4.50
  chaveiros:   12.00,   // ← ex: 10.00
  kc_dupla:    24.00,   // ← ERA 24,00 · AGORA 20,00
  // ↓ QUADROS
  quadro10x15: 39.00,  // ← ERA 39,00 · AGORA 29,00 (da tabela)
  quadro15x21: 45.00,   // ← ex: 38.00
  quadro20x30: 60.00,   // ← ex: 45.00
};

// ═══════════ 🔑 CHAVEIROS: embalagem e dúvidas ═══════════
// ↓ Edite nomes e valores da embalagem aqui (valor por chaveiro)
const EMBALAGENS = {
  nenhuma: { nome:'Somente chaveiros (sem embalagem)', v:0 },
  kit:     { nome:'Sacola + card de fundo',            v:1.00 },
  sacola:  { nome:'Somente a sacola',                  v:0.50 },
  card:    { nome:'Somente o card de fundo',           v:0.50 },
};
