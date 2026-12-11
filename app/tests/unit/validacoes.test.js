// Testes unitarios das regras de validacao da API.
// Usam o executor de testes nativo do Node (node:test),
// entao nao precisam de nenhuma dependencia extra.

// "test" registra cada caso de teste
const test = require("node:test");
// "assert" faz as verificacoes de resultado
const assert = require("node:assert/strict");

// Importa as mesmas funcoes que o server.js usa
const { tituloValido, idValido } = require("../../src/validacoes");

// ---------------------------------------------------------------
// Titulo (4 testes)
// ---------------------------------------------------------------

// Um titulo comum deve ser aceito
test("tituloValido aceita um titulo preenchido", () => {
  assert.equal(tituloValido("Estudar"), true);
});

// Texto vazio nao pode virar tarefa
test("tituloValido rejeita texto vazio", () => {
  assert.equal(tituloValido(""), false);
});

// Somente espacos tambem conta como vazio (o trim remove tudo)
test("tituloValido rejeita texto so com espacos", () => {
  assert.equal(tituloValido("   "), false);
});

// null nao e string, entao deve ser rejeitado
test("tituloValido rejeita null", () => {
  assert.equal(tituloValido(null), false);
});

// ---------------------------------------------------------------
// ID (3 testes)
// ---------------------------------------------------------------

// Um id numerico, como chega pela URL, deve ser aceito
test("idValido aceita um id numerico", () => {
  assert.equal(idValido("12"), true);
});

// Letras nao formam um id valido
test("idValido rejeita texto que nao e numero", () => {
  assert.equal(idValido("abc"), false);
});

// Numeros negativos nao existem como id no banco
test("idValido rejeita numero negativo", () => {
  assert.equal(idValido("-1"), false);
});
