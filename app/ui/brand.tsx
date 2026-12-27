import { Link } from "react-router";

export function Brand({ to }: { to: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 text-xl font-bold tracking-tight">
      <img src="/favicon.svg" alt="" width="28" height="28" />
      Protocolaí
    </Link>
  );
}
