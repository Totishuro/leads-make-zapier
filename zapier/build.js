// Gera zapier/code-step.js: o texto pronto para colar no passo "Code by Zapier" (JavaScript).
// O Zapier não aceita require, então a lógica entra inteira no arquivo.
const fs = require('node:fs');
const path = require('node:path');

const logica = fs.readFileSync(path.join(__dirname, '..', 'logica', 'lead.js'), 'utf8')
  .replace(/^module\.exports.*$/m, '')
  .trim();

const passo = `// Gerado por zapier/build.js a partir de logica/lead.js. Não editar à mão.
// Campos de entrada (Input Data) no Zapier: nome, email, telefone, empresa, cargo, origem, mensagem
${logica}

output = processarLead(inputData);
`;
fs.writeFileSync(path.join(__dirname, 'code-step.js'), passo);
console.log('zapier/code-step.js atualizado');
