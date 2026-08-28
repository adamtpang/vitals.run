import Link from "next/link";

const links = [
  { href: "/sleep", label: "sleep" },
  { href: "/diet", label: "diet" },
  { href: "/train", label: "train" },
  { href: "/mind", label: "mind" },
  { href: "/log", label: "log" },
];

export function SiteNav() {
  return (
    <header className="mb-14 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-baseline sm:justify-between">
      <Link href="/" className="font-mono text-base font-semibold tracking-tight text-foreground">
        vitals.run
      </Link>
      <nav aria-label="Protocol" className="flex flex-wrap gap-x-5 gap-y-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="font-mono text-sm text-muted-foreground hover:text-primary"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function SiteFooter({ label }: { label: string }) {
  return (
    <footer className="mt-20 border-t border-border pt-6 font-mono text-xs text-muted-foreground">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span>vitals.run</span>
        <nav aria-label="Site information" className="flex flex-wrap gap-x-4 gap-y-2">
          <Link href="/about" className="hover:text-primary">about</Link>
          <Link href="/contact" className="hover:text-primary">contact</Link>
          <Link href="/privacy" className="hover:text-primary">privacy</Link>
        </nav>
      </div>
      <p className="mt-3 text-[0.7rem]">{label}</p>
    </footer>
  );
}
