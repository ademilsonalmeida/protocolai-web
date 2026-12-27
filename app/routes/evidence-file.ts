import { fileResponse } from "~/http/file-response.server";
import { requireId } from "~/http/require-id.server";
import { apiContext } from "~/session/require-session.server";

import type { Route } from "./+types/evidence-file";

export async function loader({ params, context }: Route.LoaderArgs) {
  const path = `/complaints/${requireId(params.id)}/evidences/${requireId(params.evidenceId)}/content`;
  return fileResponse(await context.get(apiContext).open(path));
}
