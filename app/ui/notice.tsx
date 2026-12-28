import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ReactNode } from "react";

type Tone = "info" | "success" | "error";

const tones = {
  info: { icon: Info, className: "border-canary-ink bg-canary text-canary-ink" },
  success: { icon: CircleCheck, className: "border-leaf-ink bg-leaf text-leaf-ink" },
  error: { icon: CircleAlert, className: "border-stamp-solid bg-stamp text-stamp-ink" },
};

/** Mensagem destacada. Erros são anunciados na hora pelo leitor de tela; os demais, quando possível. */
export function Notice({ tone, children }: { tone: Tone; children: ReactNode }) {
  const { icon: Icon, className } = tones[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex gap-3 rounded-md border-l-4 px-4 py-3 ${className}`}
    >
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
