import { expect, test, vi } from "vitest";
import { z } from "zod";

import { ApiError } from "~/api/api-error.server";

import { submitForm, submitUpload } from "./submit-form.server";

const schema = z.object({ email: z.string().min(1, "Informe o e-mail."), password: z.string() });

function formOf(fields: Record<string, string>): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
}

test("dados inválidos voltam ao formulário sem chamar a API e sem a senha", async () => {
  const send = vi.fn<() => Promise<Response>>();

  const result = await submitForm(
    formOf({ email: "", password: "secreta", intent: "entrar" }),
    schema,
    send,
  );

  expect(send).not.toHaveBeenCalled();
  expect(result).toMatchObject({
    init: { status: 400 },
    data: {
      intent: "entrar",
      message: "Corrija os campos indicados.",
      values: { email: "", intent: "entrar" },
      fieldErrors: { email: "Informe o e-mail." },
    },
  });
  expect(JSON.stringify(result)).not.toContain("secreta");
});

test("a recusa da API mantém o status, a mensagem e o que foi digitado", async () => {
  const refusal = new ApiError({ status: 409, code: "CONCURRENT_UPDATE", message: "Recarregue." });

  const result = await submitForm(formOf({ email: "a@b.c", password: "x" }), schema, () =>
    Promise.reject(refusal),
  );

  expect(result).toMatchObject({
    init: { status: 409 },
    data: { message: "Recarregue.", values: { email: "a@b.c" }, fieldErrors: {} },
  });
});

test("falha inesperada segue para a página de erro", async () => {
  const attempt = submitForm(formOf({ email: "a@b.c", password: "x" }), schema, () =>
    Promise.reject(new TypeError("defeito")),
  );

  await expect(attempt).rejects.toThrow("defeito");
});

test("interrompe um arquivo acima do limite com o erro no campo", async () => {
  const form = new FormData();
  form.set("file", new File([new Uint8Array(1024 * 1024 + 1)], "print.png"));
  const request = new Request("http://web.test", { method: "POST", body: form });

  const send = vi.fn<() => Promise<Response>>();
  const result = await submitUpload(request, 1, z.object({ file: z.file() }), send);

  expect(send).not.toHaveBeenCalled();
  expect(result).toMatchObject({
    init: { status: 400 },
    data: { fieldErrors: { file: "O arquivo excede o limite de 1 MB." } },
  });
});
