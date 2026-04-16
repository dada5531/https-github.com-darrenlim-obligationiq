import { prisma } from "@/lib/prisma";
import { getDemoCompanyId } from "@/lib/queries";
import { GuidelinesEditor } from "@/components/settings/GuidelinesEditor";
import { ResetDemoCard } from "@/components/settings/ResetDemoCard";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const companyId = await getDemoCompanyId();
  const guidelines = await prisma.billingGuideline.findMany({
    where: { companyId },
    orderBy: { ruleName: "asc" },
  });

  // Count violations per guideline (rough match by ruleType)
  const violations = await prisma.invoiceLineItem.groupBy({
    by: ["flagReason"],
    where: { invoice: { companyId } },
    _count: { flagReason: true },
  });
  const reasonCount: Record<string, number> = {};
  for (const v of violations) {
    if (v.flagReason) reasonCount[v.flagReason] = v._count.flagReason;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-500">Settings — Billing Guidelines</h1>
        <p className="text-sm text-slate-500">
          No-code rules engine. Each guideline becomes part of the AI invoice analysis prompt.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <GuidelinesEditor
            guidelines={guidelines.map((g) => ({
              id: g.id,
              ruleName: g.ruleName,
              ruleType: g.ruleType,
              description: g.description || "",
              ruleConfig: g.ruleConfig,
              isActive: g.isActive,
              violations: reasonCount[ruleTypeToReason(g.ruleType)] || 0,
            }))}
          />
        </div>
        <div>
          <ResetDemoCard />
        </div>
      </div>
    </div>
  );
}

function ruleTypeToReason(rt: string) {
  switch (rt) {
    case "BLOCK_BILLING":
      return "BLOCK_BILLING";
    case "RATE_CAP":
      return "RATE_VIOLATION";
    case "TRAVEL":
      return "EXCESSIVE_CHARGE";
    case "STAFFING":
      return "STAFFING";
    case "CUSTOM":
      return "VAGUE_DESCRIPTION";
    default:
      return "";
  }
}
