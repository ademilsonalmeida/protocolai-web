import { data } from "react-router";
import { z } from "zod";

/** Identificador vindo do endereço. Um valor malformado é tratado como página inexistente. */
export function requireId(value: string | undefined): string {
  const id = z.guid().safeParse(value);
  if (!id.success) {
    throw data(null, { status: 404 });
  }

  return id.data;
}
