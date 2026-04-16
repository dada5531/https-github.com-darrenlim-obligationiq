// CLI entry point for `npm run db:seed` / `prisma db seed`.
// All seed logic lives in src/lib/seed.ts so it can be reused by the
// auto-seed guard (src/lib/ensureSeeded.ts) and the /api/demo/reset endpoint.
import { seedDatabase } from "../src/lib/seed";

seedDatabase()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
