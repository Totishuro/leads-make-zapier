// Quanto o mesmo fluxo gasta em cada ferramenta, por volume de leads.
// Uso: node custo/calcular.js [leads por mês...]
const planos = require('./planos.json');

// Proporções da planilha de exemplo: 2 de 12 inválidos, 4 de 12 geram aviso.
const PADRAO = { invalidos: 2 / 12, avisos: 4 / 12, polling_sem_dados_gasta: true };

function zapierTarefas(leads, p = PADRAO) {
  const validos = leads * (1 - p.invalidos);
  // Código (1) para todos; CRM (1) e planilha (1) para válidos; e-mail (1) para avisos.
  return Math.ceil(leads + validos * 2 + leads * p.avisos - 1e-9);
}

function zapierPlano(tarefas) {
  // O fluxo tem 4 passos; o plano grátis só faz Zap de 2 passos, então começa no Pro.
  const faixa = planos.zapier.pro.find((f) => tarefas <= f.tarefas_mes);
  return faixa
    ? { plano: `Pro ${faixa.tarefas_mes}`, custo_mes: faixa.preco_mes_anual }
    : { plano: 'Pro acima de 1.500 (consultar)', custo_mes: null };
}

function makeCreditos(leads, gatilho, p = PADRAO) {
  const validos = leads * (1 - p.invalidos);
  // Variáveis/normalização (1) para todos; busca no CRM, criar/atualizar e planilha (3) para válidos; e-mail para avisos.
  const porLead = leads + validos * 3 + leads * p.avisos;
  const checagens = gatilho === 'webhook' ? leads : p.polling_sem_dados_gasta ? (30 * 24 * 60) / gatilho : leads;
  return Math.ceil(porLead + checagens - 1e-9);
}

function makePlano(creditos, gatilho) {
  const { free, core } = planos.make;
  if (creditos <= free.creditos_mes && (gatilho === 'webhook' || gatilho >= free.intervalo_min)) return { plano: 'Free', custo_mes: 0 };
  const extra = Math.max(0, creditos - core.creditos_mes);
  return { plano: 'Core', custo_mes: +(core.preco_mes_anual + Math.ceil(extra / 1000) * core.credito_extra_por_mil).toFixed(2) };
}

function tabela(volumes) {
  return volumes.map((leads) => {
    const linha = { leads };
    const t = zapierTarefas(leads);
    linha.zapier = { tarefas: t, ...zapierPlano(t) };
    for (const g of [15, 60, 'webhook']) {
      const c = makeCreditos(leads, g);
      linha[`make_${g === 'webhook' ? 'webhook' : g + 'min'}`] = { creditos: c, ...makePlano(c, g) };
    }
    return linha;
  });
}

if (require.main === module) {
  const volumes = process.argv.slice(2).map(Number).filter(Boolean);
  const linhas = tabela(volumes.length ? volumes : [50, 200, 500, 1000]);
  const fmt = (x) => `${x.creditos ?? x.tarefas} → ${x.plano}${x.custo_mes == null ? '' : ` US$ ${x.custo_mes}`}`;
  console.log(`Preços conferidos em ${planos.conferido_em} (plano anual, por mês)\n`);
  console.log('| Leads/mês | Zapier (tarefas) | Make, gatilho a cada 15 min | Make, a cada 60 min | Make, webhook |');
  console.log('|---|---|---|---|---|');
  for (const l of linhas) console.log(`| ${l.leads} | ${fmt(l.zapier)} | ${fmt(l.make_15min)} | ${fmt(l.make_60min)} | ${fmt(l.make_webhook)} |`);
}

module.exports = { zapierTarefas, zapierPlano, makeCreditos, makePlano, tabela, PADRAO };
