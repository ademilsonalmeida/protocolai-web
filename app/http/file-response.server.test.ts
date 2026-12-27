import { expect, test } from "vitest";

import { fileResponse } from "./file-response.server";

test("repassa o arquivo sem os demais cabeçalhos da API", async () => {
  const source = new Response("%PDF-1.7", {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="dossie.pdf"',
      "Set-Cookie": "interno=1",
      Server: "Kestrel",
    },
  });

  const response = fileResponse(source);

  await expect(response.text()).resolves.toBe("%PDF-1.7");
  expect(Object.fromEntries(response.headers)).toEqual({
    "content-type": "application/pdf",
    "content-disposition": 'attachment; filename="dossie.pdf"',
    "cache-control": "private, no-store",
    "x-content-type-options": "nosniff",
  });
});
