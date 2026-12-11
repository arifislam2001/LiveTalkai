import { redirect } from "next/navigation";

/** Redirect root "/" directly to /login */
export default function HomePage() {
  redirect("/login");
}
