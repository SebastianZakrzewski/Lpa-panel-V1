import Link from "next/link";

type Crumb = { label: string; href?: string };

export function PanelBreadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Okruszki" className="text-[13px] leading-5 text-tertiary">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="text-tertiary hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span className="text-primary">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}