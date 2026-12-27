import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/landing.tsx"),
  route("saude", "routes/health.ts"),
  route("entrar", "routes/login.tsx"),
  route("cadastro", "routes/registration.tsx"),
  route("sair", "routes/logout.ts"),
  layout("routes/app-layout.tsx", [
    route("prazos", "routes/deadlines.tsx"),
    route("reclamacoes", "routes/complaints.tsx"),
    route("reclamacoes/nova", "routes/new-complaint.tsx"),
    route("reclamacoes/:id", "routes/complaint.tsx"),
    route("reclamacoes/:id/editar", "routes/edit-complaint.tsx"),
    route("reclamacoes/:id/contatos/novo", "routes/new-contact.tsx"),
    route("reclamacoes/:id/provas/nova", "routes/new-evidence.tsx"),
    route("reclamacoes/:id/provas/:evidenceId", "routes/evidence-file.ts"),
    route("reclamacoes/:id/dossie", "routes/dossier.ts"),
    route("conta", "routes/account.tsx"),
  ]),
] satisfies RouteConfig;
