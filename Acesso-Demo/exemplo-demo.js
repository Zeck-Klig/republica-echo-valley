// Exemplo aplicavel: perfil demo sem controle total
const demo={usuario:'visitante',senha:'echo-valley-demo',permissoes:['ver','jogar','ouvir-radio']};
function podeDemo(acao){return demo.permissoes.includes(acao);}
