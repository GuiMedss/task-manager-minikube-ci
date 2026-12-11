// Regras de validacao usadas pela API.
// Ficam num arquivo separado para que o servidor e os testes
// usem exatamente a mesma funcao, sem duplicar a regra.

// Confere se o id recebido na URL e um numero inteiro positivo.
// A regex aceita apenas digitos, entao "abc" e "-1" sao rejeitados.
function idValido(valor) {
  return /^\d+$/.test(valor);
}

// Confere se o titulo da tarefa e um texto com algum conteudo.
// Rejeita valores que nao sao string (ex.: null) e textos vazios
// ou formados apenas por espacos.
function tituloValido(titulo) {
  return typeof titulo === "string" && titulo.trim() !== "";
}

// Exporta as duas funcoes para o server.js e para os testes.
module.exports = {
  idValido,
  tituloValido
};
