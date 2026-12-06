import { redirect } from "next/navigation";

// The waveform screen was removed. Old links land on the number.
export default function Waveform() {
  redirect("/demo");
}
