# leads-make-zapier

O mesmo fluxo de leads montado no Make e no Zapier, com a regra de negócio testada em código e uma calculadora que mostra quanto cada um custa conforme o volume.

O fluxo: um lead chega pelo formulário, é limpo e pontuado, vai para o CRM (cria ou atualiza), é gravado na aba "Funil" da planilha e, se for quente e novo, o vendedor recebe um e-mail.

Fiz porque muita vaga de automação cita Make e Zapier, e a pergunta que aparece no dia a dia não é "como monta", é "qual eu uso aqui". Então montei o mesmo fluxo nos dois e fiz a conta.

## O que tem aqui

| Arquivo | Para que serve |
|---|---|
| `logica/lead.js` | A regra: normaliza nome, e-mail e telefone, dá pontos e classifica em quente, morno ou frio |
| `zapier/code-step.js` | A mesma regra pronta para colar no passo "Code by Zapier" (gerada por `npm run build`) |
| `zapier/passo-a-passo.md` | Os 7 passos do Zap |
| `make/mapeamento.md` | Os módulos do cenário e a regra reescrita em fórmulas do Make |
| `simulador.js` | Roda a planilha de exemplo e mostra o que cada ferramenta deveria fazer. É o gabarito para conferir o fluxo montado |
| `custo/` | Preços e limites dos planos (com data e fonte) e a calculadora |

## A regra do lead

| Critério | Pontos |
|---|---|
| Origem: indicação / site / evento / anúncio | 30 / 20 / 15 / 10 |
| Cargo que decide compra (dono, sócio, diretor, gerente, comprador) | 25 |
| E-mail corporativo (não Gmail, Hotmail, Outlook, Yahoo...) | 15 |
| Mensagem pede preço, proposta, cotação ou é urgente | 20 |
| Informou empresa / telefone válido | 10 / 10 |

80 pontos ou mais é quente, de 45 a 79 é morno. Sem e-mail nem telefone válido o lead é descartado. A chave do CRM é o e-mail (ou o telefone, quando não há e-mail), então quem preenche o formulário duas vezes atualiza o contato e não dispara um segundo e-mail ao vendedor.

```bash
npm run simular
```

Com os 12 leads de exemplo: 2 descartados, 9 criados no CRM, 1 atualizado, 5 quentes, 4 e-mails ao vendedor.

## Make ou Zapier

Preços e limites conferidos em 17/12/2026 nas páginas oficiais ([Zapier](https://zapier.com/pricing), [o que é tarefa no Zapier](https://zapier.com/blog/what-is-a-task-in-zapier/), [Make](https://www.make.com/en/pricing), [como o Make conta créditos](https://make.com/en/help/general/pricing-parameters)). Valores em dólar por mês no plano anual.

| | Zapier | Make |
|---|---|---|
| Plano grátis | 100 tarefas, Zap de só 2 passos, sem filtro nem webhook | 1.000 créditos, 2 cenários ativos |
| Primeiro plano pago | Pro: US$ 19,99 (750 tarefas) | Core: US$ 12 (10.000 créditos) |
| O que é cobrado | Cada passo de ação. Gatilho, filtro e formatter não contam | Cada módulo que executa, inclusive o gatilho. Router não conta |
| Intervalo do gatilho por tempo | 15 min no grátis, 2 min no Pro | 15 min no grátis, 1 min no Core |
| Regra de negócio | JavaScript num passo de código, testável fora da ferramenta | Fórmulas no editor |

Quanto este fluxo gasta (`npm run custo`):

| Leads/mês | Zapier | Make, gatilho a cada 15 min | Make, a cada 60 min | Make, webhook |
|---|---|---|---|---|
| 50 | 150 tarefas, Pro US$ 19,99 | 3.072 créditos, Core US$ 12 | 912, grátis | 242, grátis |
| 200 | 600 tarefas, Pro US$ 19,99 | 3.647, Core US$ 12 | 1.487, Core US$ 12 | 967, grátis |
| 500 | 1.500 tarefas, Pro US$ 39 | 4.797, Core US$ 12 | 2.637, Core US$ 12 | 2.417, Core US$ 12 |
| 1.000 | 3.000 tarefas, acima do Pro 1.500 | 6.714, Core US$ 12 | 4.554, Core US$ 12 | 4.834, Core US$ 12 |

O que eu tiro disso:

- **Este fluxo não cabe no Zapier grátis.** Tem 4 passos e filtro. No Make grátis ele cabe, desde que o gatilho seja webhook ou rode de hora em hora.
- **No Make, o gatilho por tempo custa mais que os leads.** A cada 15 minutos são quase 2.900 checagens por mês, com ou sem lead. Trocar por webhook é a economia mais fácil.
- **Em volume, o Make sai bem mais barato.** Com 500 leads o Zapier pede o Pro de 1.500 tarefas; o Make segue no Core.
- **Para manter, o Zapier ganha.** A regra fica num arquivo com teste. No Make a mesma regra vira fórmulas espalhadas pelo editor, e é fácil uma versão ficar diferente da outra.

A calculadora assume que, no Make, cada checagem do gatilho por tempo gasta um crédito mesmo sem lead novo. A página de preços do Make não diz isso com todas as letras; a opção fica em `custo/calcular.js` (`polling_sem_dados_gasta`). Os preços mudam: atualize `custo/planos.json` e rode de novo.

## Testes

```bash
npm test
```

São 13 testes: a regra do lead, o simulador contra o gabarito `dados/esperado.json`, o passo do Zapier rodando do mesmo jeito que o Zapier roda (`inputData` → `output`) e a calculadora de custo.

Os dados de exemplo são inventados.
