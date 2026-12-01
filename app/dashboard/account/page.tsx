import { redirect } from "next/navigation";

/** The Account page is now Settings. Old links land there. */
export default function Page() {
  redirect("/dashboard/settings");
}
