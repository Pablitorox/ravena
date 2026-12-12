# Painel da Ravena

Janelinha para Windows com botões que colam um comando no app do Discord e enviam. Cada clique = uma mensagem enviada por você; nada é enviado sozinho.

## Usar

1. Abra o **app** do Discord (não o navegador) no canal da Ravena.
2. Dê dois cliques em **`Abrir painel.cmd`**. Se o Windows avisar "O Windows protegeu o computador", clique em *Mais informações → Executar assim mesmo*.
3. Clique num botão. Desmarque **Enviar com Enter** para só colar e conferir antes.

Não precisa instalar nada: usa o PowerShell que já vem no Windows.

## Personalizar

Os botões ficam em [`comandos.json`](comandos.json). Reabra o painel depois de editar.

```json
{ "texto": "Comprar Iscas", "comando": "!banco-comprar iscas {quantidade}" }
```

Tudo entre chaves (`{quantidade}`, `{nome do peixe}`…) vira um campo para digitar antes de enviar; o último valor fica lembrado. Cuidado com as vírgulas entre os botões: sem elas o painel não abre.
