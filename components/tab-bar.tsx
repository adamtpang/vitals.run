import Link from "next/link";
import { Activity, FlaskConical, House, MessageCircle, Users } from "lucide-react";

export type Tab = "today" | "experiment" | "coach" | "room" | "waveform";

// The app's bottom tabs. Rendered outside <main>, so its icons never sit above the levers.
export function TabBar({ base = "/demo", active }: { base?: string; active: Tab }) {
  const tabs = [
    { id: "today", label: "Today", href: base, Icon: House },
    { id: "experiment", label: "Experiment", href: `${base}/experiment`, Icon: FlaskConical },
    { id: "coach", label: "Coach", href: `${base}/coach`, Icon: MessageCircle },
    { id: "room", label: "Room", href: "/room", Icon: Users },
    { id: "waveform", label: "Waveform", href: "/waveform", Icon: Activity },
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
