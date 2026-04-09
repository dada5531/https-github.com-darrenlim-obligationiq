"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function RenewButton({ renewalId }: { renewalId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const handle = async () => {
    setBusy(true);
    try {
      await fetch(`/api/ip-renewals/${renewalId}/renew`, { method: "POST" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button onClick={handle} disabled={busy} size="sm">
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
      Renew Now
    </Button>
  );
}
