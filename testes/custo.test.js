const test = require('node:test');
const assert = require('node:assert/strict');
const { zapierTarefas, zapierPlano, makeCreditos, makePlano } = require('../custo/calcular');

const SEM_PERDA = { invalidos: 0, avisos: 0, polling_sem_dados_gasta: true };

test('Zapier: 3 tarefas por lead válido sem aviso, e começa no Pro', () => {
  assert.equal(zapierTarefas(100, SEM_PERDA), 300);
  assert.equal(zapierPlano(300).plano, 'Pro 750');
  assert.equal(zapierPlano(1500).plano, 'Pro 1500');
  assert.equal(zapierPlano(1501).custo_mes, null);
});

test('Make: o gatilho por tempo pesa mais que os próprios leads', () => {
  assert.equal(makeCreditos(100, 'webhook', SEM_PERDA), 500);       // 4 módulos + 1 disparo por lead
  assert.equal(makeCreditos(100, 15, SEM_PERDA), 400 + 2880);       // 96 checagens por dia
  assert.equal(makeCreditos(100, 60, { ...SEM_PERDA, polling_sem_dados_gasta: false }), 500);
});

test('Make: plano grátis até 1.000 créditos, depois Core com crédito extra', () => {
  assert.deepEqual(makePlano(900, 'webhook'), { plano: 'Free', custo_mes: 0 });
  assert.deepEqual(makePlano(1200, 60), { plano: 'Core', custo_mes: 12 });
  assert.deepEqual(makePlano(12500, 'webhook'), { plano: 'Core', custo_mes: 15.6 });
});
