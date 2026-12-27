import { z } from "zod";

const problemSchema = z.object({
  title: z.string(),
  code: z.string(),
  errors: z.record(z.string(), z.array(z.string())).optional(),
});

type ErrorDetails = {
  status: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
  cause?: unknown;
};

/** Falha respondida pela API, ou ausência de resposta. A mensagem pode ser mostrada ao usuário. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: Record<string, string>;

  constructor({ status, code, message, fieldErrors = {}, cause }: ErrorDetails) {
    super(message, { cause });
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export function unreachable(cause: unknown): ApiError {
  return new ApiError({
    status: 503,
    code: "API_UNREACHABLE",
    message: "Não conseguimos falar com o servidor. Aguarde um instante e tente de novo.",
    cause,
  });
}

/** Lê o ProblemDetails da API. Falhas internas (500) não expõem a mensagem original. */
export async function readProblem(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => undefined);
  const problem = problemSchema.safeParse(body);
  if (!problem.success || response.status === 500) {
    return new ApiError({
      status: response.status,
      code: problem.data?.code ?? `HTTP_${response.status}`,
      message: "O servidor não conseguiu concluir o pedido. Tente de novo.",
    });
  }

  const { title, code, errors = {} } = problem.data;
  const fieldErrors = Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [field, messages[0] ?? title]),
  );
  return new ApiError({ status: response.status, code, message: title, fieldErrors });
}
