// Exemplo aplicavel: trabalho que paga no banco
const trabalhos=[{id:'entrega',nome:'Entrega rapida',recompensa:80}];
function concluirTrabalho(id,conta){const t=trabalhos.find(x=>x.id===id);if(!t)return;conta.saldo+=t.recompensa;salvarConta(conta);alert(`Voce ganhou R$ ${t.recompensa}`);}
// Como aplicar: inclua este arquivo, crie sua lista de trabalhos e ligue o botao concluirTrabalho('entrega', contaAtual).
