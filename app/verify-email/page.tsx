import { AccountPage } from "@/components/auth/page"

export const metadata = { title: "Verify your email" }
export default function Page() { return <AccountPage mode="resend-verification" /> }
