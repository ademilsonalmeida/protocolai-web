import { TextArea } from "~/forms/fields";
import type { FormFailure } from "~/forms/form-failure";
import { ButtonLink } from "~/ui/button";

import { ChangeDisclosure, ChangeForm, DateField } from "./change-form";
import type { Complaint } from "./schemas";

type ComplaintActionsProps = { complaint: Complaint; failure: FormFailure | undefined };

/** O que pode ser feito com a reclamação, conforme a situação dela. */
export function ComplaintActions({ complaint, failure }: ComplaintActionsProps) {
  return (
    <aside aria-label="Ações" className="grid content-start gap-6">
      <DossierDownload complaintId={complaint.id} />
      {complaint.status === "Resolved" ? (
        <section className="rounded-md border border-line bg-sheet p-5">
          <p className="mb-4">Reclamações resolvidas não podem ser alteradas.</p>
          <ChangeForm intent="reabrir" failure={failure} submit="Reabrir" tone="secondary" />
        </section>
      ) : (
        <FactForms complaint={complaint} failure={failure} />
      )}
      <section className="px-5">
        <ChangeDisclosure
          title="Excluir reclamação"
          intent="excluir"
          failure={failure}
          submit="Excluir definitivamente"
          tone="danger"
        >
          <p>Apaga também os contatos e as provas. Não pode ser desfeito.</p>
        </ChangeDisclosure>
      </section>
    </aside>
  );
}

function DossierDownload({ complaintId }: { complaintId: string }) {
  return (
    <section className="rounded-md border border-line bg-sheet p-5">
      <h2 className="text-xl font-bold">Dossiê</h2>
      <p className="mt-1 mb-4 text-sm text-muted">
        PDF com a linha do tempo, os prazos e a lista de provas. Não é petição nem orientação
        jurídica.
      </p>
      <ButtonLink to={`/reclamacoes/${complaintId}/dossie`} reloadDocument>
        Baixar PDF
      </ButtonLink>
    </section>
  );
}

function FactForms({ complaint, failure }: ComplaintActionsProps) {
  const disputesCharge = ["UndueCharge", "UnsolicitedService"].includes(complaint.category);

  return (
    <section className="rounded-md border border-line bg-sheet p-5">
      <h2 className="mb-2 text-xl font-bold">O que aconteceu depois?</h2>
      <ChangeDisclosure
        title="A empresa respondeu"
        intent="registrar-resposta"
        failure={failure}
        submit="Registrar resposta"
      >
        <DateField name="answeredAt" label="Data da resposta" />
        <TextArea name="summary" label="O que a empresa respondeu" maxLength={4000} required />
      </ChangeDisclosure>
      {disputesCharge && (
        <ChangeDisclosure
          title="A cobrança foi suspensa"
          intent="registrar-suspensao"
          failure={failure}
          submit="Registrar suspensão"
        >
          <DateField label="Data da suspensão" />
        </ChangeDisclosure>
      )}
      <ChangeDisclosure
        title="Pedi o histórico do atendimento"
        intent="pedir-historico"
        failure={failure}
        submit="Registrar pedido"
      >
        {complaint.historyRequestedAt && (
          <p className="text-sm text-muted">Um novo pedido reinicia o prazo de envio.</p>
        )}
        <DateField label="Data do pedido" />
      </ChangeDisclosure>
      {complaint.historyRequestedAt && !complaint.historyReceivedAt && (
        <ChangeDisclosure
          title="Recebi o histórico"
          intent="receber-historico"
          failure={failure}
          submit="Registrar recebimento"
        >
          <DateField label="Data do recebimento" />
        </ChangeDisclosure>
      )}
      <ChangeDisclosure
        title="O problema foi resolvido"
        intent="resolver"
        failure={failure}
        submit="Marcar como resolvida"
      >
        <p>Os prazos saem da agenda. Você pode reabrir quando quiser.</p>
      </ChangeDisclosure>
    </section>
  );
}
