// Date labels for fixed calendar days. No "now" is read here, so pages can prerender.

function utcNoon(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

export function dayLabel(date: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(utcNoon(date));
}

export function weekday(date: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" }).format(utcNoon(date));
}

/** A clock time in America/Chicago, for example "12:41 PM". */
export function clockLabel(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" }).format(new Date(iso));
}

/** "Waiting for Sunday's sync", or both days when two are pending. Empty when nothing is pending. */
export function waitingLine(dates: readonly string[]): string {
  if (dates.length === 0) return "";
  const names = dates.map((d) => `${weekday(d)}'s`);
  return `Waiting for ${names.join(" and ")} sync`;
}

export function shortWeekday(date: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(utcNoon(date));
}
