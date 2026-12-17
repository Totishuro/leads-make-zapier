# Montando no Make

Cabe no plano grátis (2 cenários ativos, 1.000 créditos por mês) enquanto o volume for baixo e o gatilho não rodar a cada 15 minutos. Veja a conta no README.

## Módulos

1. **Gatilho.** Duas opções:
   - *Webhooks, Custom webhook*: o formulário manda o lead na hora e só gasta crédito quando chega lead. É a opção mais barata.
   - *Google Sheets, Watch New Rows*: mais simples de ligar, mas cada checagem gasta crédito, mesmo sem lead novo.
2. **Tools, Set multiple variables** com as fórmulas abaixo. Um módulo só, um crédito por lead.
3. **Filtro** na ligação: `valido` igual a `true`.
4. **HubSpot CRM, Search for Contacts** pelo e-mail.
5. **Router** (não gasta crédito) com duas rotas: achou o contato, atualiza (*Update a Contact*); não achou, cria (*Create a Contact*).
6. **Google Sheets, Add a Row** na aba "Funil".
7. Na rota de criação, **filtro** `classe = quente` e **Gmail, Send an Email** para o vendedor.

## Fórmulas do passo 2

O Make não roda o mesmo JavaScript no plano grátis, então a regra vira fórmula. É a mesma regra de [`logica/lead.js`](../logica/lead.js); se mudar uma, mude a outra e rode o simulador.

| Variável | Fórmula (funções nativas do Make) |
|---|---|
| `email` | `lower(trim(1.email))` |
| `telefone_digitos` | `replace(1.telefone; /\D/g; emptystring)` |
| `pontos_origem` | `switch(lower(1.origem); "indicação"; 30; "indicacao"; 30; "site"; 20; "evento"; 15; "anúncio"; 10; "anuncio"; 10; 0)` |
| `pontos_cargo` | `if(contains(lower(1.cargo); "diretor") or contains(lower(1.cargo); "gerente") or contains(lower(1.cargo); "dono") or contains(lower(1.cargo); "comprador") or contains(lower(1.cargo); "sóci"); 25; 0)` |
| `pontos_empresa` | `if(length(trim(1.empresa)) > 0; 10; 0)` |
| `pontos_telefone` | `if(length(telefone_digitos) >= 10 and length(telefone_digitos) <= 13; 10; 0)` |
| `pontos_email` | `if(contains(email; "@gmail.") or contains(email; "@hotmail.") or contains(email; "@outlook.") or contains(email; "@yahoo."); 0; if(contains(email; "@"); 15; 0))` |
| `pontos_intencao` | `if(contains(lower(1.mensagem); "orçamento") or contains(lower(1.mensagem); "proposta") or contains(lower(1.mensagem); "preço") or contains(lower(1.mensagem); "cotação") or contains(lower(1.mensagem); "urgente"); 20; 0)` |
| `pontos` | soma das seis acima |
| `classe` | `if(pontos >= 80; "quente"; if(pontos >= 45; "morno"; "frio"))` |

A versão em fórmula é mais grosseira que a do JavaScript (não tira acento, não valida o formato do e-mail, aceita telefone com DDI). Esse é um dos pontos da comparação: no Zapier a regra mora num arquivo testado; no Make ela mora em campos do editor.

Os nomes exatos das funções e o separador `;` seguem o editor do Make em português; confira no próprio editor ao montar.
