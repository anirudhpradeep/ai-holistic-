import { ClientShell } from '@/components/client-shell'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <ClientShell>{children}</ClientShell>
}
