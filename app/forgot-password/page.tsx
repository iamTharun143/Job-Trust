import { AccountPage } from "@/components/auth/page"
export const metadata = { title: "Reset password" }
export default async function Page({ searchParams }: { searchParams: Promise<{ callback?: string }> }) {
  return <AccountPage mode="forgot-password" callbackFailed={(await searchParams).callback === "failed"} />
}
