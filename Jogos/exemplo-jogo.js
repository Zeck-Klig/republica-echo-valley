// Exemplo aplicavel: recorde de jogo
function salvarRecorde(jogo,pontos){const atual=Number(localStorage.getItem('recorde_'+jogo)||0);if(pontos>atual)localStorage.setItem('recorde_'+jogo,pontos);return Math.max(atual,pontos);}
// Como aplicar: chame salvarRecorde('meu-jogo', pontos) no fim da partida.
