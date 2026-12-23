// Exemplo aplicavel: niveis de acesso
const niveis={visitante:0,agente:3,mestre:7};
function podeVer(usuario,nivelMinimo){return (niveis[usuario.tipo]||0)>=nivelMinimo;}
// Como aplicar: esconda no front e valide de novo no servidor.
