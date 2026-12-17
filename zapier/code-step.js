// Gerado por zapier/build.js a partir de logica/lead.js. Não editar à mão.
// Campos de entrada (Input Data) no Zapier: nome, email, telefone, empresa, cargo, origem, mensagem
// Regra de negócio do lead. É o mesmo código que vai colado no passo
// "Code by Zapier" (via zapier/build.js) e a referência que o Make imita
// com funções nativas (ver make/mapeamento.md).

const DOMINIOS_PESSOAIS = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yahoo.com.br', 'icloud.com', 'live.com', 'bol.com.br', 'uol.com.br'];
const PONTOS_ORIGEM = { indicacao: 30, site: 20, evento: 15, anuncio: 10 };
const CARGOS_DECISORES = /\b(dono|dona|socio|socia|diretor|diretora|ceo|gerente|coordenador|coordenadora|comprador|compradora)\b/;
const INTENCAO = /\b(orcamento|preco|proposta|urgente|cotacao)\b/;

function semAcento(texto) {
  return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function nomeProprio(texto) {
  const minusculas = ['da', 'de', 'do', 'das', 'dos', 'e'];
  return String(texto || '').trim().replace(/\s+/g, ' ').toLowerCase()
    .split(' ')
    .map((p, i) => (i > 0 && minusculas.includes(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(' ');
}

function normalizarEmail(email) {
  const e = String(email || '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(e) ? e : '';
}

// Celular ou fixo brasileiro com DDD, devolvido como +55DDNNNNNNNNN
function normalizarTelefone(telefone) {
  let d = String(telefone || '').replace(/\D/g, '');
  if (d.startsWith('55') && (d.length === 12 || d.length === 13)) d = d.slice(2);
  if (d.startsWith('0')) d = d.slice(1);
  if (d.length !== 10 && d.length !== 11) return '';
  if (d.length === 11 && d[2] !== '9') return '';
  return '+55' + d;
}

function processarLead(entrada) {
  const email = normalizarEmail(entrada.email);
  const telefone = normalizarTelefone(entrada.telefone);
  const origem = semAcento(entrada.origem).trim().toLowerCase();
  const cargo = semAcento(entrada.cargo).toLowerCase();
  const mensagem = semAcento(entrada.mensagem).toLowerCase();
  const empresa = String(entrada.empresa || '').trim();

  const motivos = [];
  let pontos = 0;
  const somar = (p, motivo) => { pontos += p; motivos.push(`${motivo} (+${p})`); };

  if (PONTOS_ORIGEM[origem]) somar(PONTOS_ORIGEM[origem], `origem ${origem}`);
  if (CARGOS_DECISORES.test(cargo)) somar(25, 'cargo decide compra');
  if (empresa) somar(10, 'informou empresa');
  if (telefone) somar(10, 'telefone válido');
  if (email && !DOMINIOS_PESSOAIS.includes(email.split('@')[1])) somar(15, 'e-mail corporativo');
  if (INTENCAO.test(mensagem)) somar(20, 'pediu preço ou proposta');

  const classe = pontos >= 80 ? 'quente' : pontos >= 45 ? 'morno' : 'frio';
  const valido = Boolean(email || telefone);
  return {
    valido,
    motivo_invalido: valido ? '' : 'sem e-mail nem telefone válido',
    chave: email || telefone,
    nome: nomeProprio(entrada.nome),
    email,
    telefone,
    empresa,
    origem: origem || 'nao_informada',
    pontos,
    classe,
    // Avisa só quando o contato é novo no CRM; quem já estava lá não gera e-mail de novo.
    avisar_se_novo: valido && classe === 'quente',
    motivos: motivos.join('; '),
  };
}

output = processarLead(inputData);
