# 0003. Formulários sem dependência de JavaScript

Data: 27/12/2026. Situação: aceita.

## Contexto

Quem registra uma reclamação pode estar no celular, com conexão ruim. Perder o que foi digitado é o pior resultado.

## Decisão

Leituras usam `loader` e gravações usam `action`, com formulários HTML. O servidor valida com Zod, e as mensagens da API aparecem junto ao campo. Não há biblioteca de estado remoto nem de formulários.

O identificador de cada registro novo é criado ao abrir o formulário, e a API o aceita uma única vez.

## Consequências

- Os fluxos funcionam antes de o JavaScript carregar ou sem ele.
- Reenviar o mesmo formulário não duplica o registro.
- A validação de regras acontece no servidor, com uma ida à rede.
