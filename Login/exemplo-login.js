// Exemplo aplicavel: login simples no front-end (validacao real fica no servidor)
async function entrar(usuario,senha){const r=await fetch('/api.php?action=login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({usuario,senha})});return r.json();}
// Sign-up: POST /api.php?action=cadastro. Esqueci a senha: POST /api.php?action=recuperar com e-mail.
