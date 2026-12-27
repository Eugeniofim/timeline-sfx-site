// O que muda a cada versão do app e a conta (a mesma do Timeline SFX). A chave abaixo é a pública do Supabase.
window.TSFX = {
  supabaseUrl: 'https://uopfqlogjzuqpabptxkb.supabase.co',
  supabaseChave: 'sb_publishable_VKIdd2RNpMf3e4IEDprxJw_TOKPIHT2',
  versao: '0.2.78',
  tamanho: '1,8 GB',
  dmg: 'https://github.com/Eugeniofim/timeline-sfx-site/releases/download/v0.2.78/Timeline-SFX-0.2.78.dmg',
  // o Timeline Studio (só Mac). Fica sempre DEPOIS da versão do Timeline SFX: o app do SFX lê a primeira que achar
  studio: {
    versao: '0.26.1',
    tamanho: '1,8 GB',
    dmg: 'https://github.com/Eugeniofim/timeline-sfx-site/releases/download/studio-v0.26.1/Timeline-Studio-0.26.1.dmg',
  },
  // 11/11: a versão Windows (montada e conferida num Windows de verdade, no GitHub Actions)
  windows: {
    aberto: false,      // 23/12: o teste de 15 segundos ainda não existe no Windows; true volta a mostrar o botão
    versao: '0.2.52',
    tamanho: '447 MB',
    exe: 'https://github.com/Eugeniofim/timeline-sfx-site/releases/download/v0.2.52/Timeline-SFX-0.2.52-Windows.exe',
  },
};
