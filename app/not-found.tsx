import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="container-narrow page-shell">
      <div className="panel p-7">
        <h1 className="page-title">Page not found</h1>
        <p className="page-lead mb-5">Use the navigation to find a tool, or return to the home page.</p>
        <Button asChild><Link href="/">Go to home</Link></Button>
      </div>
    </div>
  )
}
