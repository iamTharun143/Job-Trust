import { redirect } from "next/navigation"
import { currentUser } from "@/lib/auth/server"
import { accountDestination } from "@/lib/auth/destination"
import { AccountPage } from "@/components/auth/page"
export const metadata = { title: "Sign in" }

export default async function Page({ searchParams }: { searchParams: Promise<{ callback?: string; next?: string; session?: string }> }) {
  const { callback, next, session } = await searchParams
  if (!callback && await currentUser()) redirect(accountDestination(next))
  return <AccountPage mode="login" callbackFailed={callback === "failed"} sessionExpired={session === "expired"} next={accountDestination(next)} />
}
