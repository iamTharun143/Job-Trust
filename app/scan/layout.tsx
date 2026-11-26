import { ScanSessionProvider } from "@/components/scan/session"

export default function ScanLayout({ children }: { children: React.ReactNode }) {
  return <ScanSessionProvider>{children}</ScanSessionProvider>
}
