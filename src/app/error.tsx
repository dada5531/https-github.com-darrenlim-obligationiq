"use client";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="rounded-full bg-rose-50 p-4 text-rose-600">
        <AlertTriangle className="h-10 w-10" />
      </div>
      <h1 className="mt-4 text-2xl font-bold text-navy-500">Something went wrong</h1>
      <p className="mt-1 max-w-md text-sm text-slate-500">
        {error?.message || "An unexpected error occurred while loading this page."}
      </p>
      <div className="mt-5 flex gap-2">
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
