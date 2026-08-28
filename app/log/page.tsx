"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

type LogRow = {
  log_date: string;
  bedtime: string | null;
  wake_time: string | null;
  caffeine_cutoff_hit: boolean | null;
  last_meal_time: string | null;
  creatine_taken: boolean | null;
  training_day: boolean | null;
  protein_hit: boolean | null;
  mood: number | null;
  notes: string | null;
};

function mark(v: boolean | null) {
  if (v === true) return <span className="text-primary">&#10003;</span>;
  if (v === false) return <span className="text-muted-foreground">&#10007;</span>;
  return <span className="text-muted-foreground">-</span>;
}

export default function LogPage() {
  const [rows, setRows] = useState<LogRow[]>([]);
  const [status, setStatus] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [form, setForm] = useState({
    log_date: new Date().toISOString().slice(0, 10),
    mood: "",
    bedtime: "",
    wake_time: "",
    last_meal_time: "",
    caffeine_cutoff_hit: false,
    creatine_taken: false,
    training_day: false,
    protein_hit: false,
    notes: "",
  });

  async function loadLog(token = accessToken) {
    try {
      const res = await fetch("/api/log?limit=30", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("access denied");
      const data = await res.json();
      setRows(data);
      return true;
    } catch {
      setRows([]);
      return false;
    }
  }

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Checking access...");
    const allowed = await loadLog(accessToken);
    setUnlocked(allowed);
    setStatus(allowed ? "Private log unlocked for this tab." : "Access denied.");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Saving...");
    try {
      const res = await fetch("/api/log", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          mood: form.mood || null,
        }),
      });
      if (!res.ok) throw new Error("save failed");
      setStatus("Saved.");
      loadLog();
    } catch {
      setStatus("Could not save, try again.");
    }
  }

  return (
    <>
      <SiteNav />
      <p className="mb-3 font-mono text-[0.8rem] uppercase tracking-wide text-primary">The data</p>
      <h1 className="mb-5 text-3xl font-semibold leading-tight tracking-tight">
        What gets measured gets managed.
      </h1>
      <p className="mb-10 text-lg text-muted-foreground">
        Every protocol page on this site is a claim. This is where the claim gets checked against
        what actually happened. No streaks, no scores, no gamification, just whether today hit the
        numbers or it didn&apos;t.
      </p>

      {!unlocked ? (
        <form onSubmit={handleUnlock} className="my-8 border border-border bg-card p-5">
          <Label htmlFor="access_token">Operator access token</Label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Input
              id="access_token"
              type="password"
              required
              autoComplete="current-password"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
            />
            <Button type="submit" className="shrink-0">
              Unlock private log
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Protocol records are private. The token stays in this browser tab and is not saved by
            the page.
          </p>
        </form>
      ) : (
      <form onSubmit={handleSubmit} className="my-8 grid grid-cols-2 gap-4 border border-border bg-card p-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="log_date">Date</Label>
          <Input
            id="log_date"
            type="date"
            required
            value={form.log_date}
            onChange={(e) => setForm({ ...form, log_date: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="mood">Mood (1-5)</Label>
          <select
            id="mood"
            value={form.mood}
            onChange={(e) => setForm({ ...form, mood: e.target.value })}
            className="h-10 border border-input bg-background px-3 text-sm text-foreground"
          >
            <option value="">-</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="bedtime">Bedtime</Label>
          <Input
            id="bedtime"
            type="time"
            value={form.bedtime}
            onChange={(e) => setForm({ ...form, bedtime: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="wake_time">Wake time</Label>
          <Input
            id="wake_time"
            type="time"
            value={form.wake_time}
            onChange={(e) => setForm({ ...form, wake_time: e.target.value })}
          />
        </div>
        <div className="col-span-2 flex flex-col gap-1.5">
          <Label htmlFor="last_meal_time">Last meal time</Label>
          <Input
            id="last_meal_time"
            type="time"
            value={form.last_meal_time}
            onChange={(e) => setForm({ ...form, last_meal_time: e.target.value })}
          />
        </div>

        {(
          [
            ["caffeine_cutoff_hit", "Caffeine cutoff hit (noon)"],
            ["creatine_taken", "Creatine taken"],
            ["training_day", "Trained today"],
            ["protein_hit", "Protein target hit"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="flex items-center gap-2">
            <Checkbox
              id={key}
              checked={form[key]}
              onCheckedChange={(checked) => setForm({ ...form, [key]: checked === true })}
            />
            <Label htmlFor={key} className="normal-case tracking-normal text-foreground">
              {label}
            </Label>
          </div>
        ))}

        <div className="col-span-2 flex flex-col gap-1.5">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <Button type="submit" className="col-span-2">
          Save today
        </Button>
      </form>
      )}
      {status ? <p className="-mt-6 mb-6 text-sm text-muted-foreground">{status}</p> : null}

      {unlocked ? (
      <>
      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">Recent private entries</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Bed</TableHead>
            <TableHead>Wake</TableHead>
            <TableHead>Caff</TableHead>
            <TableHead>Meal</TableHead>
            <TableHead>Creat</TableHead>
            <TableHead>Train</TableHead>
            <TableHead>Prot</TableHead>
            <TableHead>Mood</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="text-muted-foreground">
                No entries yet.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((r) => (
              <TableRow key={r.log_date}>
                <TableCell>{r.log_date.slice(0, 10)}</TableCell>
                <TableCell>{r.bedtime ? r.bedtime.slice(0, 5) : "-"}</TableCell>
                <TableCell>{r.wake_time ? r.wake_time.slice(0, 5) : "-"}</TableCell>
                <TableCell>{mark(r.caffeine_cutoff_hit)}</TableCell>
                <TableCell>{r.last_meal_time ? r.last_meal_time.slice(0, 5) : "-"}</TableCell>
                <TableCell>{mark(r.creatine_taken)}</TableCell>
                <TableCell>{mark(r.training_day)}</TableCell>
                <TableCell>{mark(r.protein_hit)}</TableCell>
                <TableCell>{r.mood ?? "-"}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      </>
      ) : null}

      <p className="mt-6">
        <Link href="/" className="cta">
          &larr; vitals.run
        </Link>
      </p>

      <SiteFooter label="log" />
    </>
  );
}
