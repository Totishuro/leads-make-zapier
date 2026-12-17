const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const { processarLead } = require('../logica/lead');

const arquivo = path.join(__dirname, '..', 'zapier', 'code-step.js');

test('code-step.js está em dia com logica/lead.js', () => {
  const antes = fs.readFileSync(arquivo, 'utf8');
  execFileSync(process.execPath, [path.join(__dirname, '..', 'zapier', 'build.js')]);
  assert.equal(fs.readFileSync(arquivo, 'utf8'), antes, 'rode npm run build e faça commit');
});

test('o passo roda do jeito que o Zapier roda (inputData -> output)', () => {
  const inputData = { nome: 'marcos', email: 'Marcos@Usinagem.ind.br', telefone: '11 98765-1234', empresa: 'Usinagem', cargo: 'Comprador', origem: 'Site', mensagem: 'orçamento' };
  const contexto = { inputData, output: null };
  vm.runInNewContext(fs.readFileSync(arquivo, 'utf8'), contexto);
  assert.deepEqual(JSON.parse(JSON.stringify(contexto.output)), processarLead(inputData));
});
