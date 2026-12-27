import { afterAll, afterEach, beforeAll } from "vitest";

import { apiServer } from "./api-server";

process.env.API_URL = "http://api.test";
process.env.SESSION_SECRET = "segredo-usado-somente-nos-testes";

beforeAll(() => apiServer.listen({ onUnhandledFrame: "error" }));
afterEach(() => apiServer.resetHandlers());
afterAll(() => apiServer.close());
