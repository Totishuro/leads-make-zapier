const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { lerCsv, simular, resumo } = require('../simulador');
const esperado = require('../dados/esperado.json');

const leads = lerCsv(path.join(__dirname, '..', 'dados', 'leads-exemplo.csv'));

test('planilha de exemplo bate com o gabarito', () => {
  const resultado = simular(leads);
  assert.deepEqual(resumo(resultado), esperado.resumo);
  assert.deepEqual(resultado, esperado.leads);
});

test('lead repetido atualiza o CRM e não avisa de novo', () => {
  const ana = simular(leads).filter((r) => r.chave === 'ana.souza@ferragens-norte.com.br');
  assert.deepEqual(ana.map((r) => [r.acao_crm, r.avisar_vendedor]), [['criar', true], ['atualizar', false]]);
});

test('quem já está no CRM só é atualizado', () => {
  const r = simular(leads.slice(0, 1), new Set(['ana.souza@ferragens-norte.com.br']));
  assert.equal(r[0].acao_crm, 'atualizar');
  assert.equal(r[0].avisar_vendedor, false);
});
