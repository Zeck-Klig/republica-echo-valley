// Exemplo aplicavel: radio que muda conforme a hora
function programaAgora(){const h=new Date().getHours();if(h<6)return'Madrugada no Vale';if(h<12)return'Manha no Vale';if(h<18)return'Tarde no Vale';return'Noite no Vale';}
// Radios reais: use <audio controls src="URL_DA_RADIO_REAL"></audio>
