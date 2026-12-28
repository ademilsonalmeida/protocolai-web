# 0005. Validação na página antes do envio

Data: 28/12/2026. Situação: aceita. Complementa a [0003](0003-formularios-sem-dependencia-de-javascript.md).

## Contexto

O balão de validação do navegador sai no idioma do navegador, mostra um campo por vez e não segue o visual da aplicação.

## Decisão

Os formulários usam `noValidate`. No envio, a página lê os atributos HTML dos campos (`required`, `type`, `minLength`) e mostra todos os erros juntos, em português, ao lado de cada campo. O foco vai ao primeiro. Depois disso, cada campo com erro é reavaliado durante a digitação.

O servidor continua a validar tudo com Zod. As mensagens de campo vazio ficam em `app/forms/missing-messages.ts` e valem para os dois lados.

Levar os esquemas do Zod para o navegador foi descartado: aumentaria o que o celular baixa para repetir o que os atributos já dizem.

## Consequências

- Os aplicativos Flutter e .NET MAUI seguem a mesma regra.
- Sem JavaScript, as mesmas mensagens vêm do servidor, com uma ida à rede.
- Regras que os atributos não expressam, como a data no futuro, só são conferidas no servidor.
