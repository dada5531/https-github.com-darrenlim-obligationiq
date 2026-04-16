import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Scale } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Sign in · ObligationIQ",
};

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2">
          <div className="rounded-lg bg-teal-500 p-2">
            <Scale className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-lg font-semibold tracking-tight text-slate-900">
              ObligationIQ
            </div>
            <div className="text-[10px] uppercase tracking-widest text-teal-700">
              Legal Intelligence
            </div>
          </div>
        </Link>
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">Sign in to the demo</h1>
          <p className="mt-1 text-sm text-slate-600">
            This instance is gated by a shared demo password. Ask your host for
            access.
          </p>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
        <div className="mt-6 text-center text-xs text-slate-500">
          Synthetic demo data · No production credentials
        </div>
      </div>
    </div>
  );
}
