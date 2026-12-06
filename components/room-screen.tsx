import { ViewTransition } from "react";
import Link from "next/link";
import { Chip } from "@/components/chip";
import { DataPanel } from "@/components/data-panel";
import { RoomBoard } from "@/components/room-board";
import { TabBar } from "@/components/tab-bar";
import { clockLabel } from "@/lib/format";
import type { RoomContext } from "@/lib/room-source";

// Screen three, the other bands. Real anonymous bands when enough of them have a score, labeled samples otherwise.
export function RoomScreen({ room, base }: { room: RoomContext; base: string }) {
  const { view } = room;
  return (
    <>
      <ViewTransition>
<main className="mx-auto max-w-2xl px-5 pt-6 pb-14 xl:max-w-7xl xl:px-10">
        <header className="flex flex-wrap items-center gap-2">
          <Link href="/" className="mr-auto inline-flex min-h-11 min-w-11 items-center text-lg font-semibold tracking-tight hover:text-rose">
            Vitals
          </Link>
          <span data-room-source={room.live ? "live" : "sample"}>
            <Chip tone={room.live ? "teal" : "quiet"}>{room.live && room.at ? `Live, read ${clockLabel(room.at)}` : "Sample bands"}</Chip>
          </span>
        </header>

        <h1 className="display mt-6 text-4xl xl:text-6xl">Other bands</h1>
        <p className="mt-2 text-muted" data-room-count>
          {room.live ? (
            <>
              <span className="num">{view.total}</span> real bands with enough nights to score, yours included
              {room.asked ? (
                <>
                  , of <span className="num">{room.asked}</span> paired
                </>
              ) : null}
              . No names, ever.
            </>
          ) : (
            <>
              <span className="num">{view.total}</span> bands. Yours is real, the rest are samples. No names, ever.
            </>
          )}
        </p>

        <RoomBoard view={view} />
        <DataPanel room={room} />
      </main>
</ViewTransition>
      <TabBar base={base} active="room" />
    </>
  );
}
