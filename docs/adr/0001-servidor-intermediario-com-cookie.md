# 0001. Servidor intermediário com sessão em cookie

Data: 27/12/2026. Situação: aceita.

## Contexto

A API entrega um token de acesso de 15 minutos e um refresh token de 30 dias. Guardá-los no navegador os exporia a qualquer script injetado na página.

## Decisão

O React Router roda em modo framework, com renderização no servidor. Só o servidor web fala com a API. Os tokens ficam em um cookie assinado, `HttpOnly` e `SameSite=Lax`, e nunca chegam ao JavaScript da página.

## Consequências

- A API não precisa liberar origens no CORS.
- O cookie é assinado, não cifrado: quem tem acesso ao navegador consegue ler os tokens.
- Trocar `SESSION_SECRET` encerra todas as sessões.
- É preciso manter um servidor Node em execução, em vez de só arquivos estáticos.
