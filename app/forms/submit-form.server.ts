import {
  MaxFileSizeExceededError,
  MaxTotalSizeExceededError,
  parseFormData,
} from "@remix-run/form-data-parser";
import { data } from "react-router";
import type { z } from "zod";

import { ApiError } from "~/api/api-error.server";

import type { FormFailure } from "./form-failure";

const maxTextSize = 256 * 1024;
const oneMegabyte = 1024 * 1024;

type Refusal = ReturnType<typeof data<FormFailure>>;

/** Lê um formulário comum, com limite de tamanho. */
export const readForm = (request: Request): Promise<FormData> =>
  parseFormData(request, { maxFiles: 0, maxFileSize: maxTextSize, maxTotalSize: maxTextSize });

/** Lê um formulário com um arquivo e interrompe o envio que passa do limite. */
async function readUploadForm(request: Request, maxMegabytes: number): Promise<FormData> {
  const maxFileSize = maxMegabytes * oneMegabyte;
  try {
    return await parseFormData(request, {
      maxFiles: 1,
      maxFileSize,
      maxTotalSize: maxFileSize + maxTextSize,
    });
  } catch (error) {
    if (error instanceof MaxFileSizeExceededError || error instanceof MaxTotalSizeExceededError) {
      throw fileTooLarge(maxMegabytes);
    }

    throw error;
  }
}

function fileTooLarge(maxMegabytes: number): ApiError {
  const message = `O arquivo excede o limite de ${maxMegabytes} MB.`;
  return new ApiError({
    status: 400,
    code: "FILE_TOO_LARGE",
    message,
    fieldErrors: { file: message },
  });
}

/**
 * Valida os campos e executa o envio. Dados inválidos e recusas da API voltam ao formulário
 * com o que foi digitado; falhas inesperadas seguem para a página de erro.
 * @example return submitForm(form, loginSchema, async (input) => { ... return redirect("/prazos"); });
 */
export async function submitForm<Input, Result>(
  form: FormData,
  schema: z.ZodType<Input>,
  send: (input: Input) => Promise<Result>,
): Promise<Result | Refusal> {
  const fields = Object.fromEntries(form);
  const parsed = schema.safeParse(fields);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] ??= issue.message;
    }

    return refuse(form, 400, "", fieldErrors);
  }

  try {
    return await send(parsed.data);
  } catch (error) {
    return refusalOf(error, form);
  }
}

/** Como {@link submitForm}, para um formulário com um arquivo de tamanho limitado. */
export async function submitUpload<Input, Result>(
  request: Request,
  maxMegabytes: number,
  schema: z.ZodType<Input>,
  send: (input: Input) => Promise<Result>,
): Promise<Result | Refusal> {
  let form: FormData;
  try {
    form = await readUploadForm(request, maxMegabytes);
  } catch (error) {
    return refusalOf(error, new FormData());
  }

  return submitForm(form, schema, send);
}

/** Converte uma recusa da API em resposta de formulário. Outros erros são relançados. */
function refusalOf(error: unknown, form: FormData): Refusal {
  if (error instanceof ApiError && error.status !== 500) {
    return refuse(form, error.status, error.message, error.fieldErrors);
  }

  throw error;
}

function refuse(
  form: FormData,
  status: number,
  message: string,
  fieldErrors: Record<string, string>,
): Refusal {
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;
  const intent = form.get("intent");
  return data(
    {
      intent: typeof intent === "string" ? intent : undefined,
      message: hasFieldErrors ? "Corrija os campos indicados." : message,
      values: typedValues(form),
      fieldErrors,
    },
    { status },
  );
}

/** Senhas e arquivos não voltam para a página. */
function typedValues(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [name, value] of form) {
    if (typeof value === "string" && name !== "password") {
      values[name] = value;
    }
  }

  return values;
}
