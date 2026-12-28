# 0004. Servidor HTTP próprio

Data: 27/12/2026. Situação: aceita.

## Contexto

O React Router recusa um envio cuja origem difere da URL da requisição. O `react-router-serve` não confia em proxy e monta a URL sempre como `http://`. Atrás de um proxy HTTPS, todo formulário respondia 400. Ele também não permite definir cabeçalhos dos arquivos estáticos.

## Decisão

A aplicação tem um servidor Express próprio, incluído no build. Com `TRUST_PROXY=true`, ele usa o protocolo e o host informados pelo proxy. Ele também define os cabeçalhos que valem para toda resposta: `nosniff` e, com `COOKIE_SECURE=true`, HSTS.

A lista `allowedActionOrigins` do React Router foi descartada: ela fixa o domínio no build e mantém a URL errada.

## Consequências

- Formulários funcionam atrás de HTTPS, e a recusa de outras origens continua.
- O proxy precisa sobrescrever os cabeçalhos em que a aplicação confia.
- O log de requisições passa a ser JSON.
- Atualizações do servidor deixam de vir prontas com o `react-router-serve`.
