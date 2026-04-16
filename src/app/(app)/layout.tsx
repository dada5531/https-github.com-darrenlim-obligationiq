import { ensureSeeded } from "@/lib/ensureSeeded";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { MobileNav } from "@/components/layout/MobileNav";
import { DemoBanner } from "@/components/layout/DemoBanner";

// App shell for all authenticated product routes (dashboard, invoices,
// matters, firms, ip-renewals, regulatory, covenants, settings, agent).
// Runs `ensureSeeded()` so the first hit on a cold serverless container
// populates the Postgres database before any downstream query runs.
// The public landing page at `/` lives outside this group and skips both
// the shell and the seed guard.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await ensureSeeded();
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <MobileNav />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 px-6 py-6 pb-16 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
      <DemoBanner />
    </div>
  );
}
