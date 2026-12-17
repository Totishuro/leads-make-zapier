// Roda a planilha de leads pela mesma regra do Zapier/Make e mostra o que cada
// ferramenta deveria fazer: criar ou atualizar no CRM, gravar no funil, avisar o vendedor.
// Serve de gabarito: rode o fluxo de verdade com o mesmo CSV e compare.
const fs = require('node:fs');
const { processarLead } = require('./logica/lead');

function lerCsv(caminho) {
  const [cabecalho, ...linhas] = fs.readFileSync(caminho, 'utf8').trim().split(/\r?\n/);
  const colunas = cabecalho.split(';');
  return linhas.map((l) => Object.fromEntries(l.split(';').map((v, i) => [colunas[i], v])));
}

function simular(leads, crmExistente = new Set()) {
  const crm = new Set(crmExistente);
  return leads.map((entrada) => {
    const lead = processarLead(entrada);
    let acao_crm = 'nenhuma';
    if (lead.valido) {
      acao_crm = crm.has(lead.chave) ? 'atualizar' : 'criar';
      crm.add(lead.chave);
    }
    return { recebido_em: entrada.recebido_em, ...lead, acao_crm, avisar_vendedor: lead.avisar_se_novo && acao_crm === 'criar' };
  });
}

function resumo(resultado) {
  const contar = (f) => resultado.filter(f).length;
  return {
    leads: resultado.length,
    invalidos: contar((r) => !r.valido),
    criados_no_crm: contar((r) => r.acao_crm === 'criar'),
    atualizados_no_crm: contar((r) => r.acao_crm === 'atualizar'),
    quentes: contar((r) => r.classe === 'quente' && r.valido),
    mornos: contar((r) => r.classe === 'morno' && r.valido),
    frios: contar((r) => r.classe === 'frio' && r.valido),
    avisos: contar((r) => r.avisar_vendedor),
  };
}

if (require.main === module) {
  const resultado = simular(lerCsv(process.argv.slice(2).find((a) => !a.startsWith('--')) || 'dados/leads-exemplo.csv'));
  for (const r of resultado) {
    const marca = !r.valido ? 'INVÁLIDO' : r.classe.toUpperCase();
    console.log(`${r.recebido_em}  ${marca.padEnd(8)} ${String(r.pontos).padStart(3)} pts  CRM:${r.acao_crm.padEnd(9)} ${r.nome}${r.avisar_vendedor ? '  -> e-mail ao vendedor' : ''}`);
  }
  console.log(resumo(resultado));
  if (process.argv.includes('--gravar')) {
    fs.writeFileSync('dados/esperado.json', JSON.stringify({ resumo: resumo(resultado), leads: resultado }, null, 2) + '\n');
    console.log('dados/esperado.json gravado');
  }
}

module.exports = { lerCsv, simular, resumo };
