import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

// Resets the demo database by re-running Prisma seed. Safe in the MVP because
// the database is file-based SQLite and contains synthetic data only.
export async function POST() {
  try {
    const { stdout, stderr } = await execAsync("npm run db:reset", {
      cwd: process.cwd(),
      env: process.env,
    });
    return NextResponse.json({
      ok: true,
      message: "Demo data has been reset.",
      stdout: stdout.slice(-500),
      stderr: stderr.slice(-500),
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed to reset demo data" },
      { status: 500 },
    );
  }
}
