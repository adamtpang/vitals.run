// Starts and stops `next start` on a fixed port for the suites that need a server.

import { execSync, spawn, type ChildProcess } from "node:child_process";

export const PORT = 3418;
export const BASE = `http://localhost:${PORT}`;

let child: ChildProcess | null = null;

export async function startServer(): Promise<void> {
  if (child) return;
  // Fixture mode, no coach key, whatever the local env files say.
  const env = { ...process.env, VITALS_DATA_SOURCE: "fixture", AI_GATEWAY_API_KEY: "", VITALS_COACH_MODEL: "" };
  child = spawn("npx", ["next", "start", "-p", String(PORT)], { shell: true, stdio: "ignore", env });
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(BASE)).ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("next start did not come up");
}

export function stopServer(): void {
  if (!child?.pid) return;
  try {
    if (process.platform === "win32") execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: "ignore" });
    else child.kill("SIGTERM");
  } catch {}
  child = null;
}
