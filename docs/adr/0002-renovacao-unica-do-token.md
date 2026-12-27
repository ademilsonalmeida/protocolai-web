# 0002. Renovação única do token

Data: 27/12/2026. Situação: aceita.

## Contexto

A API aceita cada refresh token uma vez e revoga a sessão se ele reaparecer. Duas abas abertas após o vencimento enviariam o mesmo token e derrubariam o usuário.

## Decisão

O servidor web guarda em memória a renovação em andamento de cada refresh token e entrega o mesmo resultado a todas as requisições que o apresentarem, por até 60 segundos.

## Consequências

- Abas simultâneas continuam conectadas.
- Reiniciar o servidor nesse intervalo pode exigir um novo login.
- Com mais de uma instância, será preciso um armazenamento compartilhado, como o Redis.
