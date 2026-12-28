import { CalendarDays, Hash, MessageCircle, NotebookPen, UserRound } from "lucide-react";
import { use } from "react";

import { brasiliaHint } from "~/complaints/complaint-form";
import { channelLabels } from "~/complaints/labels";
import { ApiForm, FormStateContext } from "~/forms/api-form";
import { SelectField, TextArea, TextField } from "~/forms/fields";
import { FileField } from "~/forms/file-field";
import type { FormFailure } from "~/forms/form-failure";
import { missingMessages } from "~/forms/missing-messages";
import { SubmitButton } from "~/ui/button";
import { Notice } from "~/ui/notice";

import type { Suggestion } from "./print-reading.server";

export const maxPrintMegabytes = 5;

export type ContactResult = { suggestion: Suggestion } | FormFailure;

type ContactFormsProps = { newId: string; result: ContactResult | undefined };

/** Registro manual de um contato, com a leitura opcional de um print para preenchê-lo. */
export function ContactForms({ newId, result }: ContactFormsProps) {
  const suggestion = result && "suggestion" in result ? result.suggestion : undefined;
  const failure = result && "fieldErrors" in result ? result : undefined;
  // Um arquivo grande demais é recusado antes de o servidor ler o nome do formulário.
  const isPrintFailure = failure !== undefined && failure.intent !== "salvar";

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_20rem]">
      <ContactForm
        // Uma nova leitura substitui o que estava preenchido.
        key={JSON.stringify(suggestion)}
        newId={newId}
        suggestion={suggestion}
        failure={isPrintFailure ? undefined : failure}
      />
      <PrintForm failure={isPrintFailure ? failure : undefined} />
    </div>
  );
}

type ContactFormProps = {
  newId: string;
  suggestion: Suggestion | undefined;
  failure: FormFailure | undefined;
};

function ContactForm({ newId, suggestion, failure }: ContactFormProps) {
  return (
    <ApiForm failure={failure}>
      {suggestion && <ReadingNotice companyName={suggestion.companyName} />}
      <input type="hidden" name="id" value={failure?.values.id ?? newId} />
      <SelectField
        icon={MessageCircle}
        name="channel"
        label="Canal"
        options={channelLabels}
        defaultValue={suggestion?.channel}
        missing={missingMessages.channel}
      />
      <TextField
        icon={CalendarDays}
        name="occurredAt"
        label="Data do contato"
        hint={brasiliaHint}
        type="datetime-local"
        defaultValue={suggestion?.occurredAt}
        missing={missingMessages.date}
      />
      <TextField
        icon={Hash}
        name="protocolNumber"
        label="Número do protocolo (opcional)"
        defaultValue={suggestion?.protocolNumber}
        maxLength={60}
        autoComplete="off"
      />
      <TextField
        icon={UserRound}
        name="attendantName"
        label="Quem atendeu (opcional)"
        maxLength={120}
      />
      <TextArea
        icon={NotebookPen}
        name="notes"
        label="Anotações (opcional)"
        hint="O que foi dito e prometido."
        defaultValue={suggestion?.notes}
        maxLength={4000}
      />
      <SubmitButton
        name="intent"
        value="salvar"
        pendingLabel="Salvando…"
        className="justify-self-start"
      >
        Registrar contato
      </SubmitButton>
    </ApiForm>
  );
}

function ReadingNotice({ companyName }: { companyName: string | null }) {
  return (
    <Notice tone="info">
      Confira os dados lidos do print antes de registrar.
      {companyName && ` Empresa citada na imagem: ${companyName}.`}
    </Notice>
  );
}

function PrintForm({ failure }: { failure: FormFailure | undefined }) {
  return (
    <section className="card p-4">
      <h2 className="text-lg font-bold">Preencher com um print</h2>
      <p className="mt-1 mb-4 text-sm text-muted">
        Opcional. Uma inteligência artificial lê a imagem e sugere os dados.
      </p>
      <ApiForm failure={failure} encType="multipart/form-data">
        <FileField
          name="file"
          label="Imagem"
          hint={`PNG, JPEG ou WebP de até ${maxPrintMegabytes} MB.`}
          accept=".png,.jpg,.jpeg,.webp"
          missing={missingMessages.image}
        />
        <ConsentField />
        <SubmitButton name="intent" value="ler-print" tone="secondary" pendingLabel="Lendo…">
          Ler print
        </SubmitButton>
      </ApiForm>
    </section>
  );
}

function ConsentField() {
  const error = use(FormStateContext).fieldErrors.consent;
  return (
    <div>
      <label className="flex gap-3">
        <input
          type="checkbox"
          name="consent"
          value="true"
          required
          data-missing={missingMessages.consent}
          aria-invalid={error ? true : undefined}
          aria-describedby={error && "consent-error"}
          className="mt-1 size-5 shrink-0 accent-pen"
        />
        Autorizo enviar esta imagem à Anthropic, empresa dos Estados Unidos, para leitura. O
        Protocolaí não guarda a imagem.
      </label>
      {error && (
        <p id="consent-error" className="mt-1.5 font-semibold text-stamp-ink">
          {error}
        </p>
      )}
    </div>
  );
}
