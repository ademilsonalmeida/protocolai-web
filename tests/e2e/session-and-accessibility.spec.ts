import { AxeBuilder } from "@axe-core/playwright";
import type { BrowserContext, Page } from "@playwright/test";
import { createCookieSessionStorage } from "react-router";

import { deleteAccount, expect, openComplaint, register, test } from "./app";

const publicPages = ["/", "/entrar", "/cadastro", "/pagina-inexistente"];
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test("páginas públicas são acessíveis e cabem no celular", async ({ page }) => {
  for (const path of publicPages) {
    await page.goto(path);
    await checkPage(page);
  }
});

test("a sessão se renova em abas simultâneas e as páginas internas são acessíveis", async ({
  page,
  context,
}) => {
  const account = await register(page);
  await openComplaint(page, "Cobrança em dobro");
  const complaintPath = new URL(page.url()).pathname;

  await test.step("duas abas com o token vencido continuam conectadas", async () => {
    await expireAccessToken(context);
    const otherTab = await context.newPage();
    await Promise.all([page.goto("/prazos"), otherTab.goto("/conta")]);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Prazos");
    await expect(otherTab.getByRole("heading", { level: 1 })).toHaveText("Conta");
    await otherTab.reload();
    await expect(otherTab.getByRole("heading", { level: 1 })).toHaveText("Conta");
    await otherTab.close();
  });

  const pages = [
    "/prazos",
    "/reclamacoes",
    "/reclamacoes/nova",
    "/conta",
    complaintPath,
    `${complaintPath}/editar`,
    `${complaintPath}/contatos/novo`,
    `${complaintPath}/provas/nova`,
  ];
  for (const path of pages) {
    await test.step(path, async () => {
      await page.goto(path);
      await checkPage(page);
    });
  }

  await deleteAccount(page, account);
});

async function checkPage(page: Page) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze();
    const found = violations.map(({ id, nodes }) => ({ id, html: nodes.map((node) => node.html) }));
    expect(found, `${page.url()} em ${colorScheme}`).toEqual([]);
  }

  const original = page.viewportSize();
  await page.setViewportSize({ width: 360, height: 740 });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, `rolagem horizontal em ${page.url()}`).toBe(0);
  if (original) await page.setViewportSize(original);
}

/** Reescreve o cookie com o token vencido, usando a mesma chave da aplicação em teste. */
async function expireAccessToken(context: BrowserContext) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("Defina SESSION_SECRET com a chave da aplicação em teste.");

  const name = "__sessao";
  const storage = createCookieSessionStorage({ cookie: { name, secrets: [secret] } });
  const cookie = (await context.cookies()).find((candidate) => candidate.name === name);
  if (!cookie) throw new Error("A aplicação não gravou o cookie de sessão.");

  const session = await storage.getSession(`${name}=${cookie.value}`);
  const accessTokenExpiresAt = new Date(0).toISOString();
  session.set("tokens", { ...session.get("tokens"), accessTokenExpiresAt });
  const [pair = ""] = (await storage.commitSession(session)).split(";");
  await context.addCookies([{ ...cookie, value: pair.slice(name.length + 1) }]);
}
