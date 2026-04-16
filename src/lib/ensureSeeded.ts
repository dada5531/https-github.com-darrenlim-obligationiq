// Serverless-safe auto-seed guard.
//
// On cold start the process-level `seedPromise` is null, so the first caller
// triggers `seedDatabase()` and every concurrent caller awaits the same
// promise. Subsequent requests in the same lambda instance no-op.
//
// Called from src/app/(app)/layout.tsx so any page inside the app shell
// (/dashboard, /invoices, /agent, ...) auto-seeds on first hit. The public
// landing page at `/` deliberately does NOT call this.
import { prisma } from "./prisma";
import { seedDatabase } from "./seed";

let seedPromise: Promise<void> | null = null;

export function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const count = await prisma.company.count();
      if (count === 0) {
        await seedDatabase();
      }
    })().catch((err) => {
      // Reset so a later request can retry if the first attempt failed.
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
