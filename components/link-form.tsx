"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

// Accepts a pasted participant link or the bare token, then routes to /p/<token>.
export function LinkForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [bad, setBad] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const match = value.trim().toLowerCase().match(/[a-f0-9]{64}/);
    if (!match) {
      setBad(true);
      return;
    }
    router.push(`/p/${match[0]}`);
  }

  return (
    <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
      <label htmlFor="participant-link" className="text-sm font-medium">
        Paste your participant link
      </label>
      <input
        id="participant-link"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setBad(false);
        }}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="https://vitals.run/p/..."
        className="rounded-xl border border-line bg-card px-4 py-3 text-base text-ink placeholder:text-muted/60 focus:border-rose focus:outline-none"
      />
      {bad && (
        <p role="alert" className="text-sm text-amber">
          That link is not active.{" "}
          <Link href="/demo" className="underline underline-offset-4">
            See the demo profile
          </Link>
        </p>
      )}
      <button
        type="submit"
        className="self-start rounded-full bg-rose px-6 py-3 font-semibold text-bg transition hover:brightness-110"
      >
        Open my heart score
      </button>
    </form>
  );
}
