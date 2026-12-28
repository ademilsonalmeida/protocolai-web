import { FileText, Paperclip, Trash2 } from "lucide-react";
import { Link } from "react-router";

import { ChangeDisclosure } from "~/complaints/change-form";
import type { Complaint, Evidence } from "~/complaints/schemas";
import { formatDateTime } from "~/dates";
import type { FormFailure } from "~/forms/form-failure";
import { ButtonLink } from "~/ui/button";
import { EmptyState } from "~/ui/empty-state";
import { IconTile } from "~/ui/icon-tile";

import { formatSize } from "./format-size";

type EvidenceListProps = { complaint: Complaint; failure: FormFailure | undefined };

export function EvidenceList({ complaint, failure }: EvidenceListProps) {
  const isEditable = complaint.status !== "Resolved";

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Provas</h2>
        {isEditable && (
          <ButtonLink tone="secondary" to={`/reclamacoes/${complaint.id}/provas/nova`}>
            Anexar prova
          </ButtonLink>
        )}
      </div>
      {complaint.evidences.length === 0 ? (
        <EmptyState icon={Paperclip}>Anexe prints, faturas, gravações ou documentos.</EmptyState>
      ) : (
        <ul className="grid gap-4">
          {complaint.evidences.map((evidence) => (
            <li key={evidence.id} className="card">
              <EvidenceDetails complaintId={complaint.id} evidence={evidence} />
              {isEditable && (
                <div className="border-t border-line px-4">
                  <ChangeDisclosure
                    icon={Trash2}
                    title="Remover prova"
                    intent="remover-prova"
                    target={{ evidenceId: evidence.id }}
                    failure={failure}
                    submit="Remover definitivamente"
                    tone="danger"
                  >
                    <p>O arquivo será apagado e sairá do dossiê.</p>
                  </ChangeDisclosure>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type EvidenceDetailsProps = { complaintId: string; evidence: Evidence };

function EvidenceDetails({ complaintId, evidence }: EvidenceDetailsProps) {
  return (
    <div className="flex gap-3 p-4">
      <IconTile icon={FileText} />
      <div className="min-w-0">
        <h3 className="wrap-anywhere">
          <Link
            to={`/reclamacoes/${complaintId}/provas/${evidence.id}`}
            reloadDocument
            className="text-lg link"
          >
            {evidence.fileName}
          </Link>
        </h3>
        {evidence.description && <p className="wrap-anywhere">{evidence.description}</p>}
        <p className="text-sm text-muted">
          {formatSize(evidence.sizeInBytes)}, anexada em {formatDateTime(evidence.uploadedAt)}
        </p>
        <p className="mt-1 font-mono text-xs wrap-anywhere text-muted">SHA-256 {evidence.sha256}</p>
      </div>
    </div>
  );
}
