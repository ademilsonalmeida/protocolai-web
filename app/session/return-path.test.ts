import { expect, test } from "vitest";

import { loginPath, safeReturnPath } from "./return-path";

test.each(["/reclamacoes", "/reclamacoes?situacao=Open&pagina=2"])("aceita %s", (path) => {
  expect(safeReturnPath(path)).toBe(path);
});

test.each([
  null,
  "",
  "reclamacoes",
  "https://exemplo.com",
  "//exemplo.com",
  "/\\exemplo.com",
  "/\t/exemplo.com",
  "/.//exemplo.com",
  "javascript:alert(1)",
])("recusa %j e usa a página inicial", (path) => {
  expect(safeReturnPath(path)).toBe("/prazos");
});

test.each([
  ["/reclamacoes/1/dossie", "/reclamacoes/1"],
  ["/reclamacoes/1/provas/2", "/reclamacoes/1"],
  ["/reclamacoes/1/provas/nova", "/reclamacoes/1/provas/nova"],
])("depois do login, %s volta para %s", (path, expected) => {
  const login = loginPath(new URL(path, "http://web.test"));

  expect(new URLSearchParams(login.split("?")[1]).get("voltar")).toBe(expected);
});

test("guarda o caminho e a busca de onde o usuário veio", () => {
  const path = loginPath(new URL("http://web.test/reclamacoes?pagina=2"));

  expect(new URLSearchParams(path.split("?")[1]).get("voltar")).toBe("/reclamacoes?pagina=2");
});
