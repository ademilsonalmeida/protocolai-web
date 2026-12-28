# Protocolaí Web

Aplicação web para o consumidor brasileiro guardar protocolos de atendimento, acompanhar os prazos do decreto do SAC e baixar um dossiê com as provas. Consome a [Protocolaí API](../../../protocolai-api).

![Registro de uma reclamação: o formulário é preenchido, os prazos aparecem com a base legal e o dossiê em PDF é aberto](docs/images/demo.gif)

<details>
<summary>Tema escuro</summary>

![Agenda de prazos no tema escuro, com um prazo vencido e seis a vencer](docs/images/prazos-escuro.webp)

</details>

As telas usam dados fictícios.

## O que faz

- **Agenda de prazos** vencidos e a vencer, com a base legal de cada um e uma régua que mostra onde você está.
- **Reclamações** com contatos, protocolos, respostas da empresa e situação.
- **Provas** com tipo conferido pela API e SHA-256 visível.
- **Dossiê em PDF**, factual. Não é petição nem orientação jurídica.
- **Leitura de print com IA**, opcional e com consentimento: sugere os dados para você conferir.

## Como executar

Requisitos: Docker, `openssl` e o repositório `protocolai-api` em uma pasta ao lado desta.

```bash
../protocolai-api/scripts/create-env.sh
scripts/create-env.sh
docker compose up --build --detach --wait
```

A aplicação responde em <http://localhost:3000>. Se a API estiver em outra pasta, informe o caminho em `PROTOCOLAI_API_PATH`.

Para encerrar e manter os dados:

```bash
docker compose down
```

### A partir do código

Requer [pnpm](https://pnpm.io) 10, que baixa a versão certa do Node.js para o projeto. A API precisa estar em `http://localhost:8080`.

```bash
scripts/create-env.sh
pnpm install
pnpm dev
```

A aplicação responde em <http://localhost:5173>.

## Testes

```bash
pnpm check      # formatação, tipos, lint e testes de unidade
pnpm build
pnpm test:e2e   # Chrome instalado, build pronto e API em execução
```

Os testes de unidade simulam a API no nível HTTP. Os de ponta a ponta usam a API real e verificam também acessibilidade (WCAG 2.2 AA, em claro e escuro), CSP, uso sem JavaScript e largura de 360 px. Com `BASE_URL=http://localhost:3000`, eles usam o contêiner.

A API aceita 10 chamadas de conta por minuto. Espere um minuto antes de repetir os testes de ponta a ponta.

## Arquitetura

```text
Navegador ──cookie HttpOnly──► React Router (servidor) ──JWT──► Protocolaí API
```

React 19 com React Compiler, React Router 8 em modo framework, TypeScript, Tailwind CSS 4 e Zod.

| Pasta | Responsabilidade |
| --- | --- |
| `app/routes` | Páginas: leitura, gravação e composição da tela. |
| `app/complaints`, `app/contacts`, `app/evidences`, `app/accounts` | Regras de exibição e formulários de cada assunto. |
| `app/api` | Cliente HTTP da API e tradução de erros. |
| `app/session` | Cookie, renovação de token e proteção de rotas. |
| `app/forms`, `app/ui` | Formulários acessíveis e componentes visuais. |
| `app/http` | Servidor HTTP, cabeçalhos de segurança, arquivos e log. |

Decisões registradas:

- [Servidor intermediário com sessão em cookie](docs/adr/0001-servidor-intermediario-com-cookie.md)
- [Renovação única do token](docs/adr/0002-renovacao-unica-do-token.md)
- [Formulários sem dependência de JavaScript](docs/adr/0003-formularios-sem-dependencia-de-javascript.md)
- [Servidor HTTP próprio](docs/adr/0004-servidor-http-proprio.md)
- [Validação na página antes do envio](docs/adr/0005-validacao-na-pagina-antes-do-envio.md)

## Configuração

| Variável | Efeito |
| --- | --- |
| `API_URL` | Endereço da API, visto pelo servidor web. |
| `SESSION_SECRET` | Assina o cookie de sessão. Mínimo de 32 caracteres. |
| `COOKIE_SECURE` | `true` por padrão: o cookie só trafega por HTTPS, e o navegador é instruído a não usar HTTP. Use `false` só em `http://localhost`. |
| `TRUST_PROXY` | `false` por padrão. Com `true`, usa os cabeçalhos do proxy descritos abaixo. |
| `PORT` | Porta do servidor. `3000` por padrão. |

### Publicação

Publique só atrás de um proxy HTTPS, com `COOKIE_SECURE=true` e `TRUST_PROXY=true`. Sem `TRUST_PROXY=true`, todo formulário é recusado com 400, porque a origem `https://` não confere com a do servidor.

O proxy precisa redirecionar HTTP para HTTPS e sobrescrever estes cabeçalhos, sem aceitar os valores do visitante:

- `X-Forwarded-Proto` e `X-Forwarded-Host`: formam o endereço público, conferido em cada envio de formulário.
- `X-Forwarded-For`: repassado à API para contar tentativas por visitante.

A aplicação não pode ser acessível sem passar pelo proxy.

## Limitações conhecidas

- A renovação de token fica em memória, o que limita a aplicação a uma instância.
- Para a API contar tentativas de login por visitante, ela precisa de `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true` e esta aplicação, de `TRUST_PROXY=true`. Sem isso, todos os visitantes dividem o mesmo limite.
- A leitura de prints foi testada só com a API sem chave e com respostas simuladas.
- Os testes de ponta a ponta rodam apenas no Chrome.
- Não há confirmação de e-mail nem recuperação de senha, que a API não oferece.

## Design

Linguagem visual inspirada no kit "App Mobile", publicado na Figma Community, com os mesmos nomes e valores de cor dos clientes Flutter e MAUI. O verde do kit foi escurecido onde há texto, para atender ao contraste do WCAG 2.2 AA. O tema escuro foi criado para este projeto.

## Licença

Código sob a licença [MIT](LICENSE). As fontes Inter e Atkinson Hyperlegible Mono seguem a SIL Open Font License, e os ícones do [Lucide](https://lucide.dev), a licença ISC.
