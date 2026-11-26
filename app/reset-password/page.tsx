import { AccountPage } from "@/components/auth/page"
export const dynamic = "force-dynamic"
export const metadata = { title: "Set a new password" }
export default function Page() { return <AccountPage mode="reset-password" /> }
