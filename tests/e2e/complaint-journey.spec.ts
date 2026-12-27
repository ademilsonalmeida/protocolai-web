import { readFile } from "node:fs/promises";

import type { Page } from "@playwright/test";

import { daysAgo, deleteAccount, expect, register, test } from "./app";

const invoice = Buffer.from("%PDF-1.7\nfatura de teste\n");

test("da reclamação ao dossiê", async ({ page }) => {
  const account = await register(page);

  await test.step("recusa data futura sem perder o que foi digitado", async () => {
    await page.getByRole("link", { name: "Registrar reclamação" }).click();
    await page.getByLabel("Empresa", { exact: true }).fill("Operadora Exemplo");
    await page.getByLabel("Setor").selectOption("FederallyRegulated");
    await page.getByLabel("Tipo de reclamação").selectOption("UndueCharge");
    await page.getByLabel("Resumo").fill("Cobrança em dobro");
    await page.getByLabel("O que aconteceu").fill("Cobrada duas vezes.\nSem estorno.");
    const date = page.getByLabel("Quando você reclamou na empresa");
    await date.fill(daysAgo(-2));
    await page.getByRole("button", { name: "Registrar reclamação" }).click();

    await expect(page.getByText("A data não pode estar no futuro.")).toBeVisible();
    await expect(date).toBeFocused();
    await expect(page.getByLabel("Empresa", { exact: true })).toHaveValue("Operadora Exemplo");

    await date.fill(daysAgo(3));
    await page.getByRole("button", { name: "Registrar reclamação" }).click();
    await expect(page.getByText("Reclamação registrada.")).toBeVisible();
  });

  await test.step("a cobrança não suspensa em 48 horas aparece vencida", async () => {
    const suspension = page.getByRole("article").filter({ hasText: "Suspensão da cobrança" });
    await expect(suspension.getByText("Vencido", { exact: true })).toBeVisible();
    await expect(suspension).toContainText("Decreto 13.135/2026, art. 21, § 3º");
  });

  const complaintPath = new URL(page.url()).pathname;
  await addContact(page);
  await addEvidence(page);
  await checkDossier(page);

  await test.step("a agenda leva de volta à reclamação", async () => {
    await page.getByRole("link", { name: "Prazos" }).click();
    await expect(page.getByRole("heading", { name: /^Vencidos \(1\)$/ })).toBeVisible();
    await page.getByRole("link", { name: "Operadora Exemplo" }).first().click();
  });

  await registerOutcome(page);

  await test.step("excluir pede confirmação e remove a reclamação", async () => {
    await page.getByText("Excluir reclamação").click();
    await page.getByRole("button", { name: "Excluir definitivamente" }).click();
    await expect(page.getByText("Você ainda não registrou reclamações.")).toBeVisible();
  });

  await deleteAccount(page, account);
  await page.goto(`${complaintPath}/dossie`);
  await expect(page).toHaveURL(`/entrar?voltar=${encodeURIComponent(complaintPath)}`);
});

async function addContact(page: Page) {
  await test.step("registra um contato mesmo sem a leitura de print", async () => {
    await page.getByRole("link", { name: "Registrar contato" }).click();
    await page
      .getByLabel("Imagem", { exact: true })
      .setInputFiles({ name: "print.png", mimeType: "image/png", buffer: Buffer.from("x") });
    await page.getByLabel(/^Autorizo enviar/).check();
    await page.getByRole("button", { name: "Ler print" }).click();
    await expect(page.getByRole("alert")).toBeVisible();

    await page.getByLabel("Canal").selectOption("Phone");
    await page.getByLabel("Data do contato").fill(daysAgo(3));
    await page.getByLabel(/^Número do protocolo/).fill("2026000123");
    await page.getByRole("button", { name: "Registrar contato" }).click();

    await expect(page.getByRole("heading", { name: "2026000123" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Guarda mínima da gravação" })).toBeVisible();
  });

  await test.step("registra o pedido da gravação", async () => {
    const recording = page.getByRole("group").filter({ hasText: "Pedi a gravação" });
    await recording.getByText("Pedi a gravação").click();
    await recording.getByLabel("Data do pedido").fill(daysAgo(1));
    await recording.getByRole("button", { name: "Registrar pedido" }).click();
    await expect(page.getByText("Gravação pedida no prazo")).toBeVisible();
  });
}

async function addEvidence(page: Page) {
  await test.step("recusa arquivo grande e de tipo não aceito", async () => {
    await page.getByRole("link", { name: "Anexar prova" }).click();
    const file = page.getByLabel("Arquivo");
    await file.setInputFiles({
      name: "grande.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.alloc(11 * 1024 * 1024),
    });
    await page.getByRole("button", { name: "Anexar prova" }).click();
    await expect(page.getByText("O arquivo excede o limite de 10 MB.")).toBeVisible();

    await file.setInputFiles({
      name: "falso.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("texto comum, sem assinatura de PDF"),
    });
    await page.getByRole("button", { name: "Anexar prova" }).click();
    await expect(page.getByText(/não é de um tipo aceito/)).toBeVisible();
  });

  await test.step("anexa uma prova e baixa o mesmo conteúdo", async () => {
    await page
      .getByLabel("Arquivo")
      .setInputFiles({ name: "fatura.pdf", mimeType: "application/pdf", buffer: invoice });
    await page.getByLabel(/^Descrição/).fill("Fatura com a cobrança repetida");
    await page.getByRole("button", { name: "Anexar prova" }).click();

    const download = page.waitForEvent("download");
    await page.getByRole("link", { name: "fatura.pdf" }).click();
    expect(await readFile(await (await download).path())).toEqual(invoice);
  });
}

async function checkDossier(page: Page) {
  await test.step("baixa o dossiê em PDF", async () => {
    const download = page.waitForEvent("download");
    await page.getByRole("link", { name: "Baixar PDF" }).click();
    const file = await readFile(await (await download).path());
    expect(file.subarray(0, 5).toString()).toBe("%PDF-");
  });
}

async function registerOutcome(page: Page) {
  await test.step("registra a resposta, resolve e reabre", async () => {
    await page.getByText("A empresa respondeu", { exact: true }).click();
    await page.getByLabel("Data da resposta").fill(daysAgo(1));
    await page.getByLabel("O que a empresa respondeu").fill("Prometeu estornar.");
    await page.getByRole("button", { name: "Registrar resposta" }).click();
    await expect(page.getByText("Prometeu estornar.")).toBeVisible();

    await page.getByText("O problema foi resolvido").click();
    await page.getByRole("button", { name: "Marcar como resolvida" }).click();
    await expect(page.getByText("Reclamações resolvidas não podem ser alteradas.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Registrar contato" })).toHaveCount(0);

    await page.getByRole("button", { name: "Reabrir" }).click();
    await expect(page.getByText("Respondida pela empresa")).toBeVisible();
  });
}
