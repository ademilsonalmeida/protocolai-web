import {
  CircleCheck,
  FileDown,
  History,
  Inbox,
  MessageSquareReply,
  OctagonPause,
  Trash2,
} from "lucide-react";

import { TextArea } from "~/forms/fields";
import type { FormFailure } from "~/forms/form-failure";
import { missingMessages } from "~/forms/missing-messages";
import { ButtonLink } from "~/ui/button";
import { IconTile } from "~/ui/icon-tile";

import { ChangeDisclosure, ChangeForm, DateField } from "./change-form";
import type { Complaint } from "./schemas";

type ComplaintActionsProps = { complaint: Complaint; failure: FormFailure | undefined };

/** O que pode ser feito com a reclamação, conforme a situação dela. */
export function ComplaintActions({ complaint, failure }: ComplaintActionsProps) {
  return (
    <aside aria-label="Ações" className="grid content-start gap-6">
      <DossierDownload complaintId={complaint.id} />
      {complaint.status === "Resolved" ? (
        <section className="card p-4">
          <p className="mb-4">Reclamações resolvidas não podem ser alteradas.</p>
          <ChangeForm intent="reabrir" failure={failure} submit="Reabrir" tone="secondary" />
        </section>
      ) : (
        <FactForms complaint={complaint} failure={failure} />
      )}
      <section className="card px-4">
        <ChangeDisclosure
          icon={Trash2}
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
    <section className="card p-4">
      <div className="flex items-center gap-3">
        <IconTile icon={FileDown} />
        <h2 className="text-lg font-bold">Dossiê</h2>
      </div>
      <p className="my-3 text-sm text-muted">
        PDF com a linha do tempo, os prazos e a lista de provas. Não é petição nem orientação
        jurídica.
      </p>
      <ButtonLink to={`/reclamacoes/${complaintId}/dossie`} reloadDocument className="w-full">
        Baixar PDF
      </ButtonLink>
    </section>
  );
}

function FactForms({ complaint, failure }: ComplaintActionsProps) {
  const disputesCharge = ["UndueCharge", "UnsolicitedService"].includes(complaint.category);

  return (
    <section className="card p-4">
      <h2 className="mb-2 text-lg font-bold">O que aconteceu depois?</h2>
      <div className="divide-y divide-line">
        <ChangeDisclosure
          icon={MessageSquareReply}
          title="A empresa respondeu"
          intent="registrar-resposta"
          failure={failure}
          submit="Registrar resposta"
        >
          <DateField name="answeredAt" label="Data da resposta" />
          <TextArea
            name="summary"
            label="O que a empresa respondeu"
            maxLength={4000}
            missing={missingMessages.answer}
          />
        </ChangeDisclosure>
        {disputesCharge && (
          <ChangeDisclosure
            icon={OctagonPause}
            title="A cobrança foi suspensa"
            intent="registrar-suspensao"
            failure={failure}
            submit="Registrar suspensão"
          >
            <DateField label="Data da suspensão" />
          </ChangeDisclosure>
        )}
        <ChangeDisclosure
          icon={History}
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
            icon={Inbox}
            title="Recebi o histórico"
            intent="receber-historico"
            failure={failure}
            submit="Registrar recebimento"
          >
            <DateField label="Data do recebimento" />
          </ChangeDisclosure>
        )}
        <ChangeDisclosure
          icon={CircleCheck}
          title="O problema foi resolvido"
          intent="resolver"
          failure={failure}
          submit="Marcar como resolvida"
        >
          <p>Os prazos saem da agenda. Você pode reabrir quando quiser.</p>
        </ChangeDisclosure>
      </div>
    </section>
  );
}
