import { randomBytes } from "node:crypto";

import { test as base, expect, type Page } from "@playwright/test";

/**
 * Página que reprova o teste diante de erro no console, o que inclui violações da CSP.
 * Respostas 4xx de formulário também geram uma linha no console do Chrome e são esperadas.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" && !message.text().startsWith("Failed to load resource")) {
        problems.push(message.text());
      }
    });
    await use(page);
    expect(problems).toEqual([]);
  },
});

export { expect };

export type Account = { email: string; password: string };

/** A API aceita 10 chamadas de conta por minuto. A suíte inteira usa 8: some antes de criar outra. */
export async function register(page: Page): Promise<Account> {
  const account = {
    email: `e2e-${randomBytes(6).toString("hex")}@example.com`,
    password: randomBytes(12).toString("hex"),
  };
  await page.goto("/cadastro");
  await page.getByLabel("Nome").fill("Consumidor de Teste");
  await page.getByLabel("E-mail").fill(account.email);
  await page.getByLabel("Senha").fill(account.password);
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Prazos" })).toBeVisible();
  return account;
}

export async function deleteAccount(page: Page, { password }: Account): Promise<void> {
  await page.goto("/conta");
  await page.getByLabel("Senha atual").fill(password);
  await page.getByRole("button", { name: "Excluir conta e dados" }).click();
  await expect(page.getByText("Conta e dados excluídos.")).toBeVisible();
}

/** Registra uma reclamação de cobrança indevida e termina na página dela. */
export async function openComplaint(page: Page, subject: string): Promise<void> {
  await page.goto("/reclamacoes/nova");
  await page.getByLabel("Empresa", { exact: true }).fill("Operadora Exemplo");
  await page.getByLabel("Setor").selectOption("FederallyRegulated");
  await page.getByLabel("Tipo de reclamação").selectOption("UndueCharge");
  await page.getByLabel("Resumo").fill(subject);
  await page.getByLabel("O que aconteceu").fill("A fatura foi cobrada duas vezes.");
  await page.getByLabel("Quando você reclamou na empresa").fill(daysAgo(2));
  await page.getByRole("button", { name: "Registrar reclamação" }).click();
  await expect(page.getByRole("heading", { level: 1, name: subject })).toBeVisible();
}

/** Data para um campo `datetime-local`, no horário de Brasília. */
export function daysAgo(days: number): string {
  const instant = new Date(Date.now() - days * 86_400_000);
  const options = {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  } as const;
  return new Intl.DateTimeFormat("sv-SE", options).format(instant).replace(" ", "T");
}
