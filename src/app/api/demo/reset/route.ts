import { NextResponse } from "next/server";
import { seedDatabase } from "@/lib/seed";

// Resets the demo database by re-running the seed library directly.
// Safe on Vercel: no child_process.exec, no filesystem assumptions.
// Contains only synthetic data so re-seeding is destructive-by-design.
export async function POST() {
  try {
    await seedDatabase();
    return NextResponse.json({
      ok: true,
      message: "Demo data has been reset.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed to reset demo data" },
      { status: 500 },
    );
  }
}
