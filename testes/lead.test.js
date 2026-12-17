const test = require('node:test');
const assert = require('node:assert/strict');
const { processarLead, normalizarEmail, normalizarTelefone, nomeProprio } = require('../logica/lead');

test('telefone brasileiro', () => {
  assert.equal(normalizarTelefone('(31) 99812-4410'), '+5531998124410');
  assert.equal(normalizarTelefone('+55 11 98765-1234'), '+5511987651234');
  assert.equal(normalizarTelefone('031 3333-2211'), '+553133332211');
  assert.equal(normalizarTelefone('31 8812-4410 1'), '');   // 11 dígitos sem o 9 de celular
  assert.equal(normalizarTelefone('12345'), '');
});

test('e-mail e nome', () => {
  assert.equal(normalizarEmail(' Ana.Souza@Empresa.COM.br '), 'ana.souza@empresa.com.br');
  assert.equal(normalizarEmail('julia@hotmail'), '');
  assert.equal(nomeProprio('  ana   paula DE souza '), 'Ana Paula de Souza');
});

test('pontuação e classe', () => {
  const quente = processarLead({ nome: 'x', email: 'x@fabrica.com.br', telefone: '31999990000', empresa: 'Fábrica', cargo: 'Diretor', origem: 'Indicação', mensagem: 'quero uma proposta' });
  assert.equal(quente.pontos, 110);
  assert.equal(quente.classe, 'quente');
  assert.equal(quente.avisar_se_novo, true);

  const frio = processarLead({ nome: 'y', email: 'y@gmail.com', origem: 'anúncio' });
  assert.equal(frio.pontos, 10);
  assert.equal(frio.classe, 'frio');
  assert.equal(frio.chave, 'y@gmail.com');
});

test('sem contato é inválido e nunca avisa', () => {
  const r = processarLead({ nome: 'z', cargo: 'dono', origem: 'site', empresa: 'Z' });
  assert.equal(r.valido, false);
  assert.equal(r.avisar_se_novo, false);
  assert.equal(r.chave, '');
});

test('telefone vira a chave quando não há e-mail válido', () => {
  assert.equal(processarLead({ email: 'ruim@', telefone: '(31) 98888-7777' }).chave, '+5531988887777');
});
