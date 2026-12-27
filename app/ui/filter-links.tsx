import { Link } from "react-router";

type FilterLinksProps = {
  label: string;
  /** Parâmetro de busca que o filtro altera. */
  name: string;
  options: Record<string, string>;
  current: string;
};

/** Filtro por links: funciona sem JavaScript e pode ser salvo nos favoritos. */
export function FilterLinks({ label, name, options, current }: FilterLinksProps) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {Object.entries(options).map(([value, text]) => (
          <li key={value}>
            <Link
              to={value ? `?${name}=${value}` : "?"}
              aria-current={value === current ? "true" : undefined}
              className="inline-flex min-h-11 items-center rounded-md border border-edge bg-sheet px-4 hover:border-pen aria-[current=true]:border-pen aria-[current=true]:bg-pen aria-[current=true]:font-semibold aria-[current=true]:text-on-pen"
            >
              {text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
