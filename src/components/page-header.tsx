import type { ReactNode } from "react";

/** Page title hanging from the matra rule, Bangla name beside it. */
export function PageHeader({
  title,
  bn,
  description,
  children,
}: {
  title: string;
  bn?: string;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8">
      <h1 className="matra text-h1">
        {title}
        {bn ? <span className="ml-3 text-[0.62em] font-medium text-ink-soft">{bn}</span> : null}
      </h1>
      {description ? <p className="mt-2 max-w-[60ch] text-ink-soft">{description}</p> : null}
      {children}
    </header>
  );
}
