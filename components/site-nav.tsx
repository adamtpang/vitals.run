import Link from "next/link";

// The floating pill bar on the public pages: mark and name on the left, the pages in the middle, one button on the right.
const LINKS = [
  { href: "/why", label: "Why" },
  { href: "/#how", label: "How it works" },
  { href: "/hackathon", label: "Hackathon" },
];

function PulseMark() {
  return (
    <span className="grid size-7 place-items-center rounded-lg bg-rose-soft" aria-hidden="true">
      <svg viewBox="0 0 28 28" className="pulse-mark size-7">
        <path d="M4 15h5l2.5-7 4 12 2.5-5H24" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="stroke-rose" />
      </svg>
    </span>
  );
}

export function SiteNav({ current, section }: { current?: string; section?: string }) {
  return (
    <header data-section={section} className="sticky top-[env(safe-area-inset-top)] z-40 px-3 pt-2 sm:px-6">
      <div className="mx-auto flex h-14 w-full max-w-[75rem] items-center gap-6 rounded-full border border-line bg-white pr-2 pl-5">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold tracking-tight">
          <PulseMark />
          Vitals
        </Link>
        <nav aria-label="Site" className="ml-auto hidden items-center gap-7 md:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.href === current ? "page" : undefined}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-ink hover:text-rose aria-[current=page]:text-rose"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link href="/demo" className="nav-button ml-auto inline-flex min-h-10 items-center rounded-full bg-rose px-5 text-sm text-bg hover:brightness-110 md:ml-0">
          See the demo
        </Link>
      </div>
    </header>
  );
}
