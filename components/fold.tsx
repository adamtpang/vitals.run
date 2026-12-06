import type { ComponentProps, ReactNode } from "react";
import { ChevronDown } from "lucide-react";

type DetailsProps = Omit<ComponentProps<"details">, "title" | "children" | "className">;

/** One quiet line that opens to show more. Closed by default, so a screen shows only what it needs. */
export function Fold({ label, children, className = "", ...rest }: DetailsProps & { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <details className={`fold ${className}`} {...rest}>
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm text-muted hover:text-ink">
        {label}
        <ChevronDown className="fold-chevron size-4" aria-hidden />
      </summary>
      <div className="pb-3">{children}</div>
    </details>
  );
}

/** A whole section that stays closed until asked for: a title, an optional line under it, and the rest inside. */
export function FoldCard({
  title,
  sub,
  aside,
  children,
  className = "",
  ...rest
}: DetailsProps & { title: string; sub?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <details className={`fold surface rounded-3xl ${className}`} {...rest}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 p-5 xl:px-8">
        <span className="mr-auto min-w-0">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          {sub && <span className="mt-0.5 block text-sm leading-relaxed text-muted">{sub}</span>}
        </span>
        {aside}
        <ChevronDown className="fold-chevron size-5 shrink-0 text-muted" aria-hidden />
      </summary>
      <div className="px-5 pb-5 xl:px-8 xl:pb-8">{children}</div>
    </details>
  );
}
