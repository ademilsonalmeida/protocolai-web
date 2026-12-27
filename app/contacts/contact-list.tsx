import { ChangeDisclosure, DateField } from "~/complaints/change-form";
import { channelLabels } from "~/complaints/labels";
import type { Complaint, Contact } from "~/complaints/schemas";
import { formatDateTime } from "~/dates";
import type { FormFailure } from "~/forms/form-failure";
import { ButtonLink } from "~/ui/button";

type ContactListProps = { complaint: Complaint; failure: FormFailure | undefined };

export function ContactList({ complaint, failure }: ContactListProps) {
  const isEditable = complaint.status !== "Resolved";

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Contatos</h2>
        {isEditable && (
          <ButtonLink tone="secondary" to={`/reclamacoes/${complaint.id}/contatos/novo`}>
            Registrar contato
          </ButtonLink>
        )}
      </div>
      {complaint.contacts.length === 0 ? (
        <p className="text-muted">Registre cada ligação, chat ou mensagem com o protocolo.</p>
      ) : (
        <ol className="grid gap-4">
          {complaint.contacts.map((contact) => (
            <li key={contact.id} className="rounded-md border border-line bg-sheet">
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
    <div className="px-5 py-4">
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
  );
}

type ContactActionsProps = { contact: Contact; failure: FormFailure | undefined };

function ContactActions({ contact, failure }: ContactActionsProps) {
  const target = { contactId: contact.id };

  return (
    <>
      <div className="perforation" />
      <div className="px-5 py-1">
        {!contact.recordingRequestedAt && (
          <ChangeDisclosure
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
    </>
  );
}
