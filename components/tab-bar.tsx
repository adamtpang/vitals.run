import Link from "next/link";
import { FlaskConical, HeartPulse, Users } from "lucide-react";

export type Tab = "today" | "experiment" | "room";

/** The room tab stays inside a participant's own link, so going back never lands on the demo. */
export function roomHref(base: string): string {
  return base === "/demo" ? "/room" : `${base}/room`;
}

// The app's three screens: the number, the proof, the other bands. Rendered outside <main>.
export function TabBar({ base = "/demo", active }: { base?: string; active: Tab }) {
  const tabs = [
    { id: "today", label: "Number", href: base, Icon: HeartPulse },
    { id: "experiment", label: "Proof", href: `${base}/experiment`, Icon: FlaskConical },
    { id: "room", label: "Others", href: roomHref(base), Icon: Users },
  ] as const;
  return (
    <nav
      data-tabbar
      aria-label="App"
      className="fixed inset-x-0 bottom-0 z-40 border-t print:hidden border-line bg-bg/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <ul className="mx-auto flex max-w-xl">
        {tabs.map(({ id, label, href, Icon }) => {
          const on = id === active;
          return (
            <li key={id} className="flex-1">
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium hover:text-ink ${on ? "text-ink" : "text-muted"}`}
              >
                <Icon className={`size-5 ${on ? "text-rose" : ""}`} strokeWidth={on ? 2.4 : 2} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
