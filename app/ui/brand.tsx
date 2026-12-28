import { Link } from "react-router";

type BrandProps = { to: string; className?: string };

export function Brand({ to, className = "" }: BrandProps) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2 text-xl font-bold tracking-tight ${className}`}
    >
      <img src="/favicon.svg" alt="" width="32" height="32" />
      Protocolaí
    </Link>
  );
}
