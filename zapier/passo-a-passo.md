# Montando no Zapier

Precisa do plano Pro: o fluxo tem mais de 2 passos e usa filtro, e o plano grátis só faz Zap de 2 passos sem filtro.

1. **Gatilho: Google Sheets, New Spreadsheet Row.** Planilha "Leads", aba das respostas do formulário (Google Forms grava ali).
2. **Code by Zapier, Run JavaScript.** Em *Input Data*, mapeie `nome`, `email`, `telefone`, `empresa`, `cargo`, `origem`, `mensagem`. No campo do código, cole o conteúdo de [`code-step.js`](code-step.js).
3. **Filter by Zapier.** Só continua se `valido` for `true`. (Filtro não gasta tarefa.)
4. **HubSpot, Find Contact** pelo e-mail (`email`), com a opção de criar se não achar. Preencha nome, telefone, empresa e as propriedades `classe_lead` e `pontos_lead`.
5. **Google Sheets, Create Spreadsheet Row** na aba "Funil": data, nome, chave, classe, pontos, motivos.
6. **Filter by Zapier.** Só continua se `avisar_se_novo` for `true` e o passo 4 indicar que o contato foi criado agora.
7. **Gmail, Send Email** para o vendedor: "Lead quente: {nome} ({empresa})", com os `motivos` no corpo.

Para conferir, cole as linhas de `dados/leads-exemplo.csv` na aba do formulário e compare o que chegou no HubSpot, no Funil e na caixa do vendedor com `npm run simular`.
