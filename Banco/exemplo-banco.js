// Exemplo aplicavel: conta bancaria ficticia
let conta={saldo:1500,inventario:[]};
function debitar(valor){if(conta.saldo<valor)return false;conta.saldo-=valor;return true;}
function creditar(valor){conta.saldo+=valor;}
// Como aplicar: salve conta no seu banco MySQL pela sua API, nunca no banco de outra pessoa.
