// Exemplo aplicavel: olho que aparece e segredo escondido
let cliques=0;document.querySelector('#olho').onclick=()=>{cliques++;if(cliques>=5)location.hash='#area-secreta';};
// Como aplicar: troque o elemento e o destino. Nao coloque senhas reais no front-end.
