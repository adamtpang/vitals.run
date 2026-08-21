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
    <header className="mb-14 flex items-baseline justify-between border-b border-border pb-5">
      <Link href="/" className="font-mono text-base font-semibold tracking-tight text-foreground">
        vitals.run
      </Link>
      <nav className="flex gap-5">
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
    <footer className="mt-20 flex justify-between border-t border-border pt-6 font-mono text-xs text-muted-foreground">
      <span>vitals.run</span>
      <span>{label}</span>
    </footer>
  );
}
