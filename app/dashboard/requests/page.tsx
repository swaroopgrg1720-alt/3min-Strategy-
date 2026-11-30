import { redirect } from "next/navigation";

/** Merged into the Indicator page. Old links land there. */
export default function Page() {
  redirect("/dashboard/indicator");
}
