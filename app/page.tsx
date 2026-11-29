import { redirect } from "next/navigation"
import { currentUser } from "@/lib/auth/server"

export default async function Page() {
  redirect(await currentUser() ? "/dashboard" : "/login")
}
