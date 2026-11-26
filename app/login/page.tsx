import { AccountPage } from "@/components/auth/page"
export const metadata = { title: "Sign in" }

export default async function Page({ searchParams }: { searchParams: Promise<{ callback?: string }> }) {
  const { callback } = await searchParams
  return <AccountPage mode="login" callbackFailed={callback === "failed"} />
}
