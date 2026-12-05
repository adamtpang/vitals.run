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

export function shortWeekday(date: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(utcNoon(date));
}
