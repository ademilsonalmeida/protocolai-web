import { daysAgo, deleteAccount, expect, openComplaint, register, test } from "./app";

test.use({ javaScriptEnabled: false });

test("entra e registra uma reclamação sem JavaScript", async ({ page, context }) => {
  const account = await register(page);
  await context.clearCookies();

  await page.goto("/reclamacoes/nova");
  await expect(page).toHaveURL(/\/entrar\?voltar=/);
  await page.getByLabel("E-mail").fill(account.email);
  await page.getByLabel("Senha").fill(account.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/reclamacoes/nova");

  await openComplaint(page, "Cobrança sem JavaScript");
  await page.getByText("Pedi o histórico do atendimento").click();
  await page.getByLabel("Data do pedido").fill("2030-01-01T10:00");
  await page.getByRole("button", { name: "Registrar pedido" }).click();
  await expect(page.getByLabel("Data do pedido")).toHaveValue("2030-01-01T10:00");
  await expect(page.getByText("A data não pode estar no futuro.")).toBeVisible();

  await test.step("reenviar o mesmo formulário não duplica a reclamação", async () => {
    await page.goto("/reclamacoes/nova");
    const form = {
      id: await page.locator("input[name=id]").inputValue(),
      companyName: "Empresa Reenviada",
      sector: "Other",
      category: "General",
      subject: "Envio repetido",
      description: "Mesmo formulário enviado duas vezes.",
      registeredAt: daysAgo(1),
    };
    for (let attempt = 0; attempt < 2; attempt++) {
      expect((await page.request.post("/reclamacoes/nova", { form })).ok()).toBe(true);
    }
    await page.goto("/reclamacoes");
    await expect(page.getByRole("link", { name: "Empresa Reenviada" })).toHaveCount(1);
  });

  await deleteAccount(page, account);
});
