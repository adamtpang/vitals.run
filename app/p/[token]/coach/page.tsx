import { Suspense } from "react";
import { redirect } from "next/navigation";

// The coach screen was folded into the number screen. Old links land there.
async function Go({ params }: { params: Promise<{ token: string }> }): Promise<never> {
  const { token } = await params;
  redirect(`/p/${encodeURIComponent(token)}`);
}

export default function ParticipantCoach({ params }: PageProps<"/p/[token]/coach">) {
  return (
    <Suspense fallback={null}>
      <Go params={params} />
    </Suspense>
  );
}
