# Contexto da aplicação

## Propósito

O Protocolaí ajuda o consumidor brasileiro a provar que reclamou e a saber quando a empresa descumpriu o prazo. Esta aplicação é o cliente web: apresenta e coleta os dados. Regras legais e armazenamento ficam na Protocolaí API.

## Domínio

Atendimento ao consumidor (SAC) sob os Decretos 11.034/2022 e 13.135/2026.

| Termo | Significado |
| --- | --- |
| Reclamação | Demanda registrada em uma empresa. |
| Contato | Um atendimento, com canal, data e protocolo. |
| Prova | Arquivo anexado, identificado por SHA-256. |
| Prazo | Limite calculado pela API, com a base legal. |
| Dossiê | PDF factual com linha do tempo, prazos e provas. |

## Responsabilidades

- Manter a sessão do usuário sem expor tokens ao navegador.
- Converter datas entre o horário de Brasília e o formato da API.
- Apresentar prazos, situações e mensagens de erro em português.
- Repassar arquivos em fluxo, sem guardar cópia.

## Limites

- Não calcula prazos nem decide se o decreto se aplica.
- Não guarda dados além do cookie de sessão.
- Não redige petições nem orienta juridicamente.

## Fluxos principais

1. **Entrada:** o servidor troca e-mail e senha por tokens na API e os grava em um cookie assinado.
2. **Leitura:** cada página protegida renova o token se preciso, consulta a API no servidor e chega pronta ao navegador.
3. **Gravação:** o formulário vai ao servidor, que valida e chama a API. A recusa volta com o que foi digitado; o sucesso redireciona com um aviso.
4. **Leitura de print:** com consentimento, a imagem segue para a API, que consulta a Anthropic. Os dados voltam como sugestão no formulário de contato.
5. **Arquivos:** provas e dossiê passam pelo servidor em fluxo, sempre como download.

## Arquitetura e tecnologia

React 19 e React Router 8 em modo framework, com renderização no servidor Node.js. Contratos da API verificados com Zod. A CSP usa nonce e não permite estilo ou script embutido sem ele.

## Sistemas externos

- **Protocolaí API (saída, HTTP):** único destino das chamadas do servidor web.

## Fontes de referência

Em ordem de precedência: código e testes, configuração, [decisões de arquitetura](docs/adr) e [README](README.md).
