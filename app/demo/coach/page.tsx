import { redirect } from "next/navigation";

// The coach screen was folded into the number screen. Old links land there.
export default function DemoCoach() {
  redirect("/demo");
}
