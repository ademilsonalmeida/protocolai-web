import { Building2, CalendarDays, FileText, Landmark, Tag, TextQuote } from "lucide-react";

import { toLocalInput } from "~/dates";
import { ApiForm } from "~/forms/api-form";
import { SelectField, TextArea, TextField } from "~/forms/fields";
import type { FormFailure } from "~/forms/form-failure";
import { missingMessages } from "~/forms/missing-messages";
import { SubmitButton } from "~/ui/button";

import { categoryLabels, sectorLabels } from "./labels";
import type { Complaint } from "./schemas";

type ComplaintFormProps = {
  failure: FormFailure | undefined;
  /** Identificador criado antes do envio, para que reenviar não duplique a reclamação. */
  newId?: string;
  complaint?: Complaint;
};

export const brasiliaHint = "Horário de Brasília.";

export function ComplaintForm({ failure, newId, complaint }: ComplaintFormProps) {
  return (
    <ApiForm failure={failure} className="max-w-2xl">
      {newId && <input type="hidden" name="id" value={failure?.values.id ?? newId} />}
      <TextField
        icon={Building2}
        name="companyName"
        label="Empresa"
        defaultValue={complaint?.companyName}
        maxLength={160}
        missing={missingMessages.companyName}
      />
      <SelectField
        icon={Landmark}
        name="sector"
        label="Setor"
        hint="Define se o decreto do SAC se aplica."
        options={sectorLabels}
        defaultValue={complaint?.sector}
        missing={missingMessages.sector}
      />
      <SelectField
        icon={Tag}
        name="category"
        label="Tipo de reclamação"
        options={categoryLabels}
        defaultValue={complaint?.category}
        missing={missingMessages.category}
      />
      <TextField
        icon={TextQuote}
        name="subject"
        label="Resumo"
        hint="Exemplo: cobrança em dobro na fatura de outubro."
        defaultValue={complaint?.subject}
        maxLength={160}
        missing={missingMessages.subject}
      />
      <TextArea
        icon={FileText}
        name="description"
        label="O que aconteceu"
        rows={8}
        defaultValue={complaint?.description}
        maxLength={8000}
        missing={missingMessages.description}
      />
      <TextField
        icon={CalendarDays}
        name="registeredAt"
        label="Quando você reclamou na empresa"
        hint={`O prazo de resposta conta a partir daqui. ${brasiliaHint}`}
        type="datetime-local"
        defaultValue={complaint && toLocalInput(complaint.registeredAt)}
        missing={missingMessages.date}
      />
      <SubmitButton pendingLabel="Salvando…" className="justify-self-start">
        {complaint ? "Salvar alterações" : "Registrar reclamação"}
      </SubmitButton>
    </ApiForm>
  );
}
