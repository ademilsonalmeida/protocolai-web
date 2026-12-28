import { Mic, PhoneCall, Trash2 } from "lucide-react";

import { ChangeDisclosure, DateField } from "~/complaints/change-form";
import { channelLabels } from "~/complaints/labels";
import type { Complaint, Contact } from "~/complaints/schemas";
import { formatDateTime } from "~/dates";
import type { FormFailure } from "~/forms/form-failure";
import { ButtonLink } from "~/ui/button";
import { EmptyState } from "~/ui/empty-state";
import { IconTile } from "~/ui/icon-tile";

type ContactListProps = { complaint: Complaint; failure: FormFailure | undefined };

export function ContactList({ complaint, failure }: ContactListProps) {
  const isEditable = complaint.status !== "Resolved";

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Contatos</h2>
        {isEditable && (
          <ButtonLink tone="secondary" to={`/reclamacoes/${complaint.id}/contatos/novo`}>
            Registrar contato
          </ButtonLink>
        )}
      </div>
      {complaint.contacts.length === 0 ? (
        <EmptyState icon={PhoneCall}>
          Registre cada ligação, chat ou mensagem com o protocolo.
        </EmptyState>
      ) : (
        <ol className="grid gap-4">
          {complaint.contacts.map((contact) => (
            <li key={contact.id} className="card">
              <ContactSlip contact={contact} />
              {isEditable && <ContactActions contact={contact} failure={failure} />}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function ContactSlip({ contact }: { contact: Contact }) {
  return (
    <div className="flex gap-3 p-4">
      <IconTile icon={PhoneCall} />
      <div className="min-w-0">
        <h3 className="font-mono text-xl font-semibold tracking-wide wrap-anywhere">
          {contact.protocolNumber ?? "Sem protocolo"}
        </h3>
        <p>
          {channelLabels[contact.channel]}, {formatDateTime(contact.occurredAt)}
          {contact.attendantName && `, com ${contact.attendantName}`}
        </p>
        {contact.notes && (
          <p className="mt-2 wrap-anywhere whitespace-pre-line text-muted">{contact.notes}</p>
        )}
        {contact.recordingRequestedAt && (
          <p className="mt-2">Gravação pedida em {formatDateTime(contact.recordingRequestedAt)}</p>
        )}
      </div>
    </div>
  );
}

type ContactActionsProps = { contact: Contact; failure: FormFailure | undefined };

function ContactActions({ contact, failure }: ContactActionsProps) {
  const target = { contactId: contact.id };

  return (
    <div className="divide-y divide-line border-t border-line px-4">
      {!contact.recordingRequestedAt && (
        <ChangeDisclosure
          icon={Mic}
          title="Pedi a gravação"
          intent="pedir-gravacao"
          target={target}
          failure={failure}
          submit="Registrar pedido"
        >
          <DateField label="Data do pedido" />
        </ChangeDisclosure>
      )}
      <ChangeDisclosure
        icon={Trash2}
        title="Remover contato"
        intent="remover-contato"
        target={target}
        failure={failure}
        submit="Remover definitivamente"
        tone="danger"
      >
        <p>O protocolo e as anotações deste contato serão apagados.</p>
      </ChangeDisclosure>
    </div>
  );
}
