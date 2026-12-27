import type { ReactNode } from "react";

type Tone = "info" | "success" | "error";

const tones: Record<Tone, string> = {
  info: "bg-canary text-canary-ink",
  success: "bg-leaf text-leaf-ink",
  error: "bg-stamp text-stamp-ink",
};

/** Mensagem destacada. Erros são anunciados na hora pelo leitor de tela; os demais, quando possível. */
export function Notice({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-md px-4 py-3 ${tones[tone]}`}
    >
      {children}
    </div>
  );
}
