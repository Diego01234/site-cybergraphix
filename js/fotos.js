// ═══════════ FOTOS DOS PRODUTOS — é só este arquivo que você edita ═══════════
// • Coloque a imagem na pasta img/ e escreva o nome dela entre aspas.
// • Várias fotos = carrossel:  ['foto1.jpg', 'foto2.jpg'],
// • Para excluir, apague o nome. Lista vazia [] = sem botão "Visualizar".
// • O nome tem que ser IGUAL ao do arquivo (maiúsculas e .jpg/.jpeg contam).

const TEMPO_FECHAR = 8;   // segundos até o pop-up fechar sozinho (0 = não fecha)

const FOTOS = {
  // ── Polaroides ──
  Pequena: [],
  media:   [],
  grande:  [],
  custom:  [],            // personalizada
  tp:      [],            // tirinha
  // ── Outros ──
  photocards: [],
  foto10x15:  [],
  // ── Quadros ──
  quadro10x15: [],
  quadro15x21: [],
  quadro20x30: [],
  // ── Chaveiros ──
  chaveiros:    ['chaveiro_3x4.jpg'],
  kc_coracao:   ['chaveiro_coracao.jpg'],
  kc_spotify:   [],
  kc_spotify2:  [],
  kc_dupla:     [],
  kc_casal:     [],
  kc_flork:     [],
  kc_dono:      [],
  kc_photocard: [],
  kc_polaG:     ['chaveiro_polo_grande.jpeg'],
  kc_polaP:     [],
};
