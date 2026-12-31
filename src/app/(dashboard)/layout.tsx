import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AuthGate } from "@/features/auth/components/auth-gate";

export default function DashboardLayout({ children, modal }: { children: React.ReactNode; modal?: React.ReactNode }) {
  return (
    <DashboardShell>
      <AuthGate>{children}{modal}</AuthGate>
    </DashboardShell>
  );
}
