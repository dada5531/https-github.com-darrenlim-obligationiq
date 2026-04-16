/* eslint-disable @typescript-eslint/no-explicit-any */
// Seed logic as a reusable library. Called by:
//   - prisma/seed.ts CLI wrapper (local `npm run db:seed`)
//   - src/lib/ensureSeeded.ts (first hosted request auto-seed)
//   - src/app/api/demo/reset/route.ts (Reset Demo button, serverless-safe)

import { prisma } from "./prisma";

// ---------- helpers ----------
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};
const daysAhead = (n: number) => daysAgo(-n);
const monthsAgo = (n: number) => {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return d;
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
function randInt(min: number, max: number) {
  return Math.floor(rand(min, max + 1));
}

// UTBMS billing codes used in legal e-billing
const UTBMS = [
  { code: "L110", desc: "Fact investigation / development" },
  { code: "L120", desc: "Analysis / strategy" },
  { code: "L160", desc: "Settlement / non-binding ADR" },
  { code: "L210", desc: "Pleadings" },
  { code: "L240", desc: "Dispositive motions" },
  { code: "L310", desc: "Written discovery" },
  { code: "L330", desc: "Depositions" },
  { code: "L440", desc: "Other trial preparation" },
  { code: "L510", desc: "Appellate motions and submissions" },
  { code: "B110", desc: "Case administration" },
  { code: "B210", desc: "Asset acquisition / disposition" },
  { code: "P200", desc: "Patent prosecution" },
  { code: "P300", desc: "Patent litigation" },
];

const VAGUE_DESCRIPTIONS = [
  "Legal research",
  "Review documents",
  "Email correspondence",
  "Internal call",
  "File review",
];

const BLOCK_DESCRIPTIONS = [
  "Research and draft memo and review documents and call with client regarding strategy",
  "Review pleadings and prepare deposition outline and confer with co-counsel and revise discovery responses",
  "Document review and witness preparation and call with opposing counsel and update case strategy memo",
  "Draft motion and review supporting exhibits and meet with team and revise filing and prepare for hearing",
];

const STAFFING_VIOLATION_DESCRIPTIONS = [
  "Document organization and bates stamping for production",
  "Cite-checking memo and updating table of authorities",
  "File assembly for binders for upcoming hearing",
  "Index of deposition exhibits and chronological organization",
];

const TASK_DESCRIPTIONS = [
  "Draft summary judgment motion section II",
  "Telephonic conference with expert witness Dr. Romero",
  "Review and analyze opposing motion to compel",
  "Prepare for and attend deposition of plaintiff's CFO",
  "Draft response to second set of interrogatories",
  "Negotiate revised license terms with counterparty",
  "Review settlement framework draft from mediator",
  "Draft cease and desist letter to alleged infringer",
  "Analyze claim construction implications for portfolio",
  "Review and revise patent application Section 3 specification",
  "Conduct prior art search for new continuation application",
  "Draft trademark opposition response brief",
  "Coordinate evidence collection from custodians",
  "Prepare witness outline for upcoming deposition",
];

export async function seedDatabase() {
  console.log("Resetting database...");
  // Delete in reverse dependency order
  await prisma.covenantTestResult.deleteMany();
  await prisma.covenant.deleteMany();
  await prisma.covenantDocument.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.iPRenewalWindow.deleteMany();
  await prisma.iPAsset.deleteMany();
  await prisma.invoiceLineItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.matter.deleteMany();
  await prisma.timekeeper.deleteMany();
  await prisma.lawFirm.deleteMany();
  await prisma.billingGuideline.deleteMany();
  await prisma.obligation.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  console.log("Creating company + users...");
  const company = await prisma.company.create({
    data: {
      name: "Meridian Technologies",
      industry: "Technology",
      revenue: 3_000_000_000,
    },
  });

  const sarah = await prisma.user.create({
    data: {
      email: "sarah.chen@meridian.example",
      name: "Sarah Chen",
      role: "ADMIN",
      companyId: company.id,
    },
  });
  const james = await prisma.user.create({
    data: {
      email: "james.park@meridian.example",
      name: "James Park",
      role: "LEGAL_OPS",
      companyId: company.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "maria.santos@meridian.example",
      name: "Maria Santos",
      role: "VIEWER",
      companyId: company.id,
    },
  });

  console.log("Creating law firms + timekeepers...");
  const firmDefs = [
    {
      name: "Kirkland & Sterling",
      city: "New York",
      amLawRanking: "AmLaw 50",
      timekeepers: [
        { name: "Katherine Whitmore", title: "PARTNER", standard: 1200, negotiated: 1100 },
        { name: "David Rosenberg", title: "PARTNER", standard: 1150, negotiated: 1050 },
        { name: "Jennifer Morrison", title: "SENIOR_ASSOCIATE", standard: 825, negotiated: 725 },
        { name: "Michael Chen", title: "ASSOCIATE", standard: 595, negotiated: 545 },
        { name: "Robert Kane", title: "PARALEGAL", standard: 350, negotiated: 320 },
      ],
    },
    {
      name: "Baker & Associates",
      city: "Chicago",
      amLawRanking: "AmLaw 100",
      timekeepers: [
        { name: "Thomas Baker", title: "PARTNER", standard: 950, negotiated: 875 },
        { name: "Lisa Yamamoto", title: "SENIOR_ASSOCIATE", standard: 685, negotiated: 625 },
        { name: "Daniel Foster", title: "ASSOCIATE", standard: 495, negotiated: 460 },
        { name: "Amanda Williams", title: "PARALEGAL", standard: 285, negotiated: 265 },
      ],
    },
    {
      name: "Chen IP Group",
      city: "San Francisco",
      amLawRanking: "Boutique",
      timekeepers: [
        { name: "Wei Chen", title: "PARTNER", standard: 875, negotiated: 800 },
        { name: "Priya Iyer", title: "PARTNER", standard: 850, negotiated: 775 },
        { name: "Kevin Park", title: "SENIOR_ASSOCIATE", standard: 595, negotiated: 545 },
        { name: "Sofia Rodriguez", title: "ASSOCIATE", standard: 425, negotiated: 395 },
        { name: "Noah Patel", title: "PARALEGAL", standard: 265, negotiated: 250 },
      ],
    },
    {
      name: "Whitmore Defense LLP",
      city: "Boston",
      amLawRanking: "AmLaw 200",
      timekeepers: [
        { name: "Margaret Sullivan", title: "PARTNER", standard: 925, negotiated: 850 },
        { name: "Andrew Henderson", title: "SENIOR_ASSOCIATE", standard: 650, negotiated: 595 },
        { name: "Rachel Goldman", title: "ASSOCIATE", standard: 465, negotiated: 425 },
        { name: "Brian Walsh", title: "PARALEGAL", standard: 295, negotiated: 275 },
      ],
    },
    {
      name: "Pacific Regulatory Partners",
      city: "Washington, D.C.",
      amLawRanking: "Boutique",
      timekeepers: [
        { name: "Eleanor Watts", title: "PARTNER", standard: 985, negotiated: 900 },
        { name: "Marcus Reilly", title: "SENIOR_ASSOCIATE", standard: 705, negotiated: 645 },
        { name: "Hannah Brooks", title: "ASSOCIATE", standard: 510, negotiated: 470 },
      ],
    },
    {
      name: "GlobalCounsel LLP",
      city: "London",
      amLawRanking: "AmLaw 100",
      timekeepers: [
        { name: "Charles Hartley", title: "PARTNER", standard: 1100, negotiated: 1000 },
        { name: "Aisha Khan", title: "SENIOR_ASSOCIATE", standard: 775, negotiated: 715 },
        { name: "James O'Sullivan", title: "ASSOCIATE", standard: 545, negotiated: 495 },
        { name: "Olivia Tan", title: "PARALEGAL", standard: 315, negotiated: 295 },
      ],
    },
  ];

  const firms: any[] = [];
  for (const def of firmDefs) {
    const firm = await prisma.lawFirm.create({
      data: {
        name: def.name,
        city: def.city,
        amLawRanking: def.amLawRanking,
        companyId: company.id,
        timekeepers: {
          create: def.timekeepers.map((t) => ({
            name: t.name,
            title: t.title,
            standardRate: t.standard,
            negotiatedRate: t.negotiated,
          })),
        },
      },
      include: { timekeepers: true },
    });
    firms.push(firm);
  }

  console.log("Creating matters...");
  const matterDefs = [
    // 8 Litigation
    { title: "Acme Corp Patent Infringement Defense", type: "LITIGATION", firm: 0, budget: 2_000_000, leak: "over" },
    { title: "Global Tech v. Meridian Trade Secrets", type: "LITIGATION", firm: 0, budget: 1_500_000, leak: "over" },
    { title: "Phoenix Inc Class Action Defense", type: "LITIGATION", firm: 3, budget: 850_000, leak: "near" },
    { title: "Retaliation Suit — Marketing Dept", type: "LITIGATION", firm: 3, budget: 425_000, leak: "healthy" },
    { title: "Wrongful Termination — VP Sales", type: "LITIGATION", firm: 3, budget: 350_000, leak: "over" },
    { title: "Patent Validity Challenge — '729", type: "LITIGATION", firm: 2, budget: 950_000, leak: "near" },
    { title: "Vendor Dispute — Northstar Solutions", type: "LITIGATION", firm: 1, budget: 275_000, leak: "healthy" },
    { title: "False Advertising Claim — Competitor X", type: "LITIGATION", firm: 0, budget: 600_000, leak: "over" },
    // 5 Transactional
    { title: "Acquisition of Helix Robotics", type: "TRANSACTIONAL", firm: 5, budget: 1_750_000, leak: "near" },
    { title: "Series F Equity Financing", type: "TRANSACTIONAL", firm: 1, budget: 450_000, leak: "healthy" },
    { title: "JV with Northbeam Energy", type: "TRANSACTIONAL", firm: 5, budget: 800_000, leak: "healthy" },
    { title: "Divestiture — Legacy Hardware Unit", type: "TRANSACTIONAL", firm: 1, budget: 1_100_000, leak: "over" },
    { title: "Convertible Note Restructure", type: "TRANSACTIONAL", firm: 1, budget: 200_000, leak: "healthy" },
    // 4 IP
    { title: "Quantum Compute Portfolio Prosecution", type: "IP", firm: 2, budget: 650_000, leak: "healthy" },
    { title: "Trademark Watch Program", type: "IP", firm: 2, budget: 125_000, leak: "healthy" },
    { title: "EU Design Right Filings 2024", type: "IP", firm: 2, budget: 95_000, leak: "healthy" },
    { title: "ML Patent Family — Continuation", type: "IP", firm: 2, budget: 380_000, leak: "over" },
    // 3 Regulatory
    { title: "SOX 404 Annual Compliance", type: "REGULATORY", firm: 4, budget: 220_000, leak: "healthy" },
    { title: "FTC Inquiry — Privacy Practices", type: "REGULATORY", firm: 4, budget: 550_000, leak: "healthy" },
    { title: "EU AI Act Readiness Assessment", type: "REGULATORY", firm: 4, budget: 175_000, leak: "healthy" },
  ];

  const matters: any[] = [];
  for (let i = 0; i < matterDefs.length; i++) {
    const def = matterDefs[i];
    const firm = firms[def.firm];
    const matter = await prisma.matter.create({
      data: {
        title: def.title,
        matterNumber: `2024-${String(847 + i).padStart(4, "0")}`,
        type: def.type,
        status: "OPEN",
        lawFirmId: firm.id,
        budget: def.budget,
        currentSpend: 0,
        openDate: daysAgo(randInt(60, 540)),
        companyId: company.id,
        internalLeadId: pick([sarah.id, james.id]),
      },
    });
    matters.push({ ...matter, leak: def.leak, firmIdx: def.firm });
  }

  console.log("Creating invoices + line items...");
  const statusPlan = [
    ...Array(40).fill("APPROVED"),
    ...Array(12).fill("PENDING"),
    ...Array(5).fill("FLAGGED"),
    ...Array(3).fill("REJECTED"),
  ];

  for (let i = statusPlan.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [statusPlan[i], statusPlan[j]] = [statusPlan[j], statusPlan[i]];
  }

  let invoiceCounter = 1000;
  let totalSpendTracker = 0;

  const matterPool: any[] = [];
  for (const m of matters) {
    const weight = m.leak === "over" ? 6 : m.leak === "near" ? 4 : 2;
    for (let k = 0; k < weight; k++) matterPool.push(m);
  }

  const matterSpend: Record<string, number> = {};

  for (let i = 0; i < statusPlan.length; i++) {
    const status = statusPlan[i];
    const matter = matterPool[i % matterPool.length];
    const firm = firms[matter.firmIdx];
    const submitted = daysAgo(randInt(5, 300));
    const reviewed =
      status === "APPROVED" || status === "REJECTED" || status === "FLAGGED"
        ? new Date(submitted.getTime() + randInt(3, 25) * 86400000)
        : null;

    const lineItemCount = randInt(5, 15);
    const lineItems: any[] = [];
    let invTotal = 0;

    for (let li = 0; li < lineItemCount; li++) {
      const tk: any = pick(firm.timekeepers);
      const utbms = pick(UTBMS);
      const roll = Math.random();

      let description = pick(TASK_DESCRIPTIONS);
      let hours = +rand(0.3, 4.0).toFixed(1);
      let rate = tk.negotiatedRate;
      let flagStatus: "CLEAN" | "WARNING" | "VIOLATION" = "CLEAN";
      let flagReason: string | null = null;
      let aiAnalysis: string | null = null;
      let confidence: number | null = null;

      if (roll < 0.08) {
        description = pick(BLOCK_DESCRIPTIONS);
        hours = +rand(4.5, 8.5).toFixed(1);
        flagStatus = "VIOLATION";
        flagReason = "BLOCK_BILLING";
        confidence = +rand(0.88, 0.97).toFixed(2);
        aiAnalysis = `BLOCK BILLING: This ${hours}-hour entry describes multiple distinct tasks (research, drafting, document review, client call). Under billing guideline BG-001, entries exceeding 0.5 hours must describe a single task. Recommended action: Request itemized breakdown from firm.`;
      } else if (roll < 0.13 && tk.title !== "PARALEGAL") {
        rate = +(tk.negotiatedRate * rand(1.05, 1.18)).toFixed(0);
        flagStatus = "VIOLATION";
        flagReason = "RATE_VIOLATION";
        confidence = +rand(0.94, 0.99).toFixed(2);
        const overage = +((rate - tk.negotiatedRate) * hours).toFixed(0);
        aiAnalysis = `RATE VIOLATION: Timekeeper ${tk.name} (${tk.title.replace("_", " ")}) billed at $${rate}/hr. Negotiated rate per the 2024 rate card is $${tk.negotiatedRate}/hr. Overage on this entry: $${overage}.`;
      } else if (roll < 0.18 && tk.title === "PARTNER") {
        description = pick(STAFFING_VIOLATION_DESCRIPTIONS);
        hours = +rand(1.0, 3.5).toFixed(1);
        flagStatus = "VIOLATION";
        flagReason = "STAFFING";
        confidence = +rand(0.85, 0.95).toFixed(2);
        const savings = +((tk.negotiatedRate - 295) * hours).toFixed(0);
        aiAnalysis = `STAFFING: Partner ${tk.name} billed ${hours} hours for "${description.toLowerCase()}." This task is typically performed by paralegals at $250-350/hr. Potential savings: $${savings}.`;
      } else if (roll < 0.22) {
        description = pick(VAGUE_DESCRIPTIONS);
        flagStatus = "WARNING";
        flagReason = "VAGUE_DESCRIPTION";
        confidence = +rand(0.7, 0.85).toFixed(2);
        aiAnalysis = `VAGUE DESCRIPTION: Entry "${description}" provides insufficient detail to evaluate the work performed. Billing guideline BG-008 requires descriptions of at least 20 characters with specific task context.`;
      } else if (roll < 0.25) {
        description = "First-class airfare for travel to depositions";
        hours = 0;
        rate = 0;
        const amt = +rand(2400, 5800).toFixed(0);
        flagStatus = "VIOLATION";
        flagReason = "EXCESSIVE_CHARGE";
        confidence = 0.99;
        aiAnalysis = `EXCESSIVE CHARGE: First-class airfare ($${amt}) violates billing guideline BG-003 prohibiting first-class travel. Recommended action: Reimburse coach equivalent only.`;
        invTotal += amt;
        lineItems.push({
          utbmsCode: "B110",
          description,
          timekeeperId: tk.id,
          hours,
          rate,
          amount: amt,
          workDate: new Date(submitted.getTime() - randInt(3, 30) * 86400000),
          flagStatus,
          flagReason,
          confidenceScore: confidence,
          aiAnalysis,
        });
        continue;
      } else if (roll < 0.27) {
        description = "Working dinner with co-counsel and witness team";
        hours = 0;
        rate = 0;
        const amt = +rand(420, 980).toFixed(0);
        flagStatus = "VIOLATION";
        flagReason = "EXCESSIVE_CHARGE";
        confidence = 0.92;
        aiAnalysis = `EXCESSIVE CHARGE: Meal expense of $${amt} exceeds $75/person guideline. Recommended action: Reimburse $75 × headcount.`;
        invTotal += amt;
        lineItems.push({
          utbmsCode: "B110",
          description,
          timekeeperId: tk.id,
          hours,
          rate,
          amount: amt,
          workDate: new Date(submitted.getTime() - randInt(3, 30) * 86400000),
          flagStatus,
          flagReason,
          confidenceScore: confidence,
          aiAnalysis,
        });
        continue;
      }

      const amount = +(hours * rate).toFixed(0);
      invTotal += amount;
      lineItems.push({
        utbmsCode: utbms.code,
        description,
        timekeeperId: tk.id,
        hours,
        rate,
        amount,
        workDate: new Date(submitted.getTime() - randInt(3, 30) * 86400000),
        flagStatus,
        flagReason,
        confidenceScore: confidence,
        aiAnalysis,
      });
    }

    if (i < 4 && lineItems.length >= 2) {
      const dup = { ...lineItems[0] };
      dup.timekeeperId = (pick(firm.timekeepers) as any).id;
      dup.flagStatus = "VIOLATION";
      dup.flagReason = "DUPLICATE";
      dup.confidenceScore = 0.93;
      dup.aiAnalysis =
        "DUPLICATE: Identical task description and date as another timekeeper on this matter. Two attorneys cannot bill for the same work without justification. Recommended action: Approve only one entry.";
      invTotal += dup.amount;
      lineItems.push(dup);
    }

    const flagCount = lineItems.filter((l) => l.flagStatus !== "CLEAN").length;
    let finalStatus = status;
    if (status === "PENDING" && flagCount > 0) finalStatus = "PENDING";
    if (status === "FLAGGED" && flagCount === 0) finalStatus = "PENDING";

    let approved = 0;
    let adjustment = 0;
    if (finalStatus === "APPROVED") {
      const violationDeduction = lineItems
        .filter((l) => l.flagStatus === "VIOLATION")
        .reduce((sum, l) => sum + l.amount * 0.55, 0);
      adjustment = +violationDeduction.toFixed(0);
      approved = +(invTotal - adjustment).toFixed(0);
    } else if (finalStatus === "REJECTED") {
      approved = 0;
      adjustment = invTotal;
    }

    matterSpend[matter.id] = (matterSpend[matter.id] || 0) + (finalStatus === "REJECTED" ? 0 : invTotal);
    totalSpendTracker += finalStatus === "REJECTED" ? 0 : invTotal;

    await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-${invoiceCounter++}`,
        matterId: matter.id,
        lawFirmId: firm.id,
        submittedDate: submitted,
        reviewedDate: reviewed,
        status: finalStatus,
        totalAmount: +invTotal.toFixed(0),
        approvedAmount: approved,
        adjustmentAmount: adjustment,
        companyId: company.id,
        lineItems: { create: lineItems },
      },
    });
  }

  for (const m of matters) {
    let target: number;
    if (m.leak === "over") target = m.budget * rand(1.05, 1.45);
    else if (m.leak === "near") target = m.budget * rand(0.9, 1.0);
    else target = m.budget * rand(0.25, 0.65);
    await prisma.matter.update({
      where: { id: m.id },
      data: { currentSpend: +target.toFixed(0) },
    });
  }

  console.log(`Total invoice spend tracker: $${totalSpendTracker.toFixed(0)}`);

  console.log("Creating billing guidelines...");
  const guidelines = [
    {
      ruleName: "No Block Billing > 0.5 Hours",
      ruleType: "BLOCK_BILLING",
      description: "Each line item over 0.5 hours must describe a single discrete task.",
      ruleConfig: JSON.stringify({ maxHours: 0.5, multiTaskKeywords: ["and", "review and draft", "multiple"] }),
    },
    {
      ruleName: "Partner Rate Cap — $950/hr",
      ruleType: "RATE_CAP",
      description: "Partners may not bill above $950/hr without pre-approval.",
      ruleConfig: JSON.stringify({ level: "PARTNER", maxRate: 950 }),
    },
    {
      ruleName: "No First-Class Travel",
      ruleType: "TRAVEL",
      description: "First-class airfare is not reimbursable under any circumstance.",
      ruleConfig: JSON.stringify({ disallowed: ["first_class_air"] }),
    },
    {
      ruleName: "Meal Cap — $75/person",
      ruleType: "TRAVEL",
      description: "Meals are reimbursed up to $75 per person.",
      ruleConfig: JSON.stringify({ maxMealPerPerson: 75 }),
    },
    {
      ruleName: "Partner Research Pre-approval",
      ruleType: "STAFFING",
      description: "Independent research by partners requires written pre-approval.",
      ruleConfig: JSON.stringify({ level: "PARTNER", taskCodes: ["L120"], requiresApproval: true }),
    },
    {
      ruleName: "Deposition Staffing Limit",
      ruleType: "STAFFING",
      description: "No more than 2 attorneys may bill at depositions.",
      ruleConfig: JSON.stringify({ maxAttendees: 2, taskCodes: ["L330"] }),
    },
    {
      ruleName: "Monthly Accrual Reports Required",
      ruleType: "TASK_CODE",
      description: "Firms must submit accrual reports by the 5th of each month.",
      ruleConfig: JSON.stringify({ deadlineDayOfMonth: 5 }),
    },
    {
      ruleName: "Description Minimum Length",
      ruleType: "CUSTOM",
      description: "Line item descriptions must be at least 20 characters with specific task context.",
      ruleConfig: JSON.stringify({ minLength: 20 }),
    },
  ];

  for (const g of guidelines) {
    await prisma.billingGuideline.create({
      data: { ...g, companyId: company.id, isActive: true },
    });
  }

  console.log("Creating IP assets + renewal windows...");
  const ipDefs = [
    { title: "ML-Powered Anomaly Detection System", type: "PATENT", reg: "US10,847,392", jur: "United States", filing: -3200, expiry: 25, value: 4_500_000, cost: 18_000 },
    { title: "Quantum-Resistant Cryptographic Method", type: "PATENT", reg: "US11,234,556", jur: "United States", filing: -2400, expiry: 60, value: 5_000_000, cost: 22_000 },
    { title: "Distributed Ledger Synchronization", type: "PATENT", reg: "EP3,485,392", jur: "European Union", filing: -2000, expiry: 18, value: 3_200_000, cost: 25_000 },
    { title: "Edge-Compute Inference Pipeline", type: "PATENT", reg: "JP6,847,221", jur: "Japan", filing: -1500, expiry: 220, value: 2_750_000, cost: 14_500 },
    { title: "Adaptive Bandwidth Allocation", type: "PATENT", reg: "US10,234,887", jur: "United States", filing: -3000, expiry: 75, value: 1_850_000, cost: 16_000 },
    { title: "Multi-Tenant Data Isolation Method", type: "PATENT", reg: "US10,887,221", jur: "United States", filing: -2700, expiry: 145, value: 1_400_000, cost: 15_000 },
    { title: "Photonic Compute Substrate", type: "PATENT", reg: "EP3,221,884", jur: "European Union", filing: -1800, expiry: 310, value: 4_200_000, cost: 24_000 },
    { title: "Real-Time Stream Compression", type: "PATENT", reg: "US11,002,338", jur: "United States", filing: -1600, expiry: 8, value: 950_000, cost: 12_000 },
    { title: "MERIDIAN (Word Mark)", type: "TRADEMARK", reg: "USPTO 5,887,221", jur: "United States", filing: -2800, expiry: 410, value: 2_500_000, cost: 3_500 },
    { title: "MeridianOne Logo", type: "TRADEMARK", reg: "USPTO 6,002,884", jur: "United States", filing: -1700, expiry: 50, value: 850_000, cost: 3_200 },
    { title: "MERIDIAN (EU Word Mark)", type: "TRADEMARK", reg: "EUIPO 018992884", jur: "European Union", filing: -2100, expiry: 165, value: 1_600_000, cost: 4_500 },
    { title: "QuantumStack", type: "TRADEMARK", reg: "USPTO 6,221,447", jur: "United States", filing: -1100, expiry: 280, value: 600_000, cost: 3_400 },
    { title: "EdgeForge", type: "TRADEMARK", reg: "USPTO 6,331,887", jur: "United States", filing: -800, expiry: 540, value: 450_000, cost: 3_400 },
    { title: "ServerRack Bezel Design", type: "DESIGN", reg: "USD 887,221", jur: "United States", filing: -1500, expiry: 95, value: 220_000, cost: 1_800 },
    { title: "Console Touch Surface Design", type: "DESIGN", reg: "EUIPO RCD 008221", jur: "European Union", filing: -1200, expiry: 200, value: 175_000, cost: 1_500 },
  ];

  const ipAssets: any[] = [];
  for (const d of ipDefs) {
    const filing = daysAgo(-d.filing);
    const expiry = daysAhead(d.expiry);
    const grant = new Date(filing.getTime() + 365 * 86400000);
    const asset = await prisma.iPAsset.create({
      data: {
        title: d.title,
        type: d.type,
        registrationNumber: d.reg,
        jurisdiction: d.jur,
        filingDate: filing,
        grantDate: grant,
        expiryDate: expiry,
        status: "ACTIVE",
        estimatedValue: d.value,
        renewalCost: d.cost,
        companyId: company.id,
      },
    });
    ipAssets.push({ ...asset, expiryDays: d.expiry });
  }

  for (const a of ipAssets) {
    const status =
      a.expiryDays <= 30 ? "ACTION_REQUIRED" : a.expiryDays <= 90 ? "ACTION_REQUIRED" : "UPCOMING";
    await prisma.iPRenewalWindow.create({
      data: {
        ipAssetId: a.id,
        windowOpenDate: daysAhead(a.expiryDays - 120),
        deadlineDate: daysAhead(a.expiryDays),
        feeAmount: a.renewalCost,
        status,
      },
    });
  }

  await prisma.iPRenewalWindow.create({
    data: {
      ipAssetId: ipAssets[0].id,
      windowOpenDate: daysAgo(180),
      deadlineDate: daysAgo(90),
      feeAmount: ipAssets[0].renewalCost,
      status: "RENEWED",
      renewedDate: daysAgo(95),
      renewedById: sarah.id,
    },
  });
  await prisma.iPRenewalWindow.create({
    data: {
      ipAssetId: ipAssets[5].id,
      windowOpenDate: daysAgo(220),
      deadlineDate: daysAgo(120),
      feeAmount: ipAssets[5].renewalCost,
      status: "RENEWED",
      renewedDate: daysAgo(130),
      renewedById: james.id,
    },
  });

  console.log("Creating obligations + alerts...");
  const pendingInvoices = await prisma.invoice.findMany({
    where: { companyId: company.id, status: "PENDING" },
    include: { matter: true },
  });
  for (const inv of pendingInvoices.slice(0, 8)) {
    const due = new Date(inv.submittedDate.getTime() + 14 * 86400000);
    const overdue = due.getTime() < Date.now();
    const ob = await prisma.obligation.create({
      data: {
        type: "INVOICE_REVIEW",
        title: `Review ${inv.invoiceNumber} — ${inv.matter.title}`,
        description: `Outstanding invoice review for ${inv.matter.title}.`,
        dueDate: due,
        status: overdue ? "OVERDUE" : "PENDING",
        priority: overdue ? "HIGH" : "MEDIUM",
        assignedToId: pick([sarah.id, james.id]),
        companyId: company.id,
      },
    });
    await prisma.invoice.update({ where: { id: inv.id }, data: { obligationId: ob.id } });

    if (overdue) {
      await prisma.alert.create({
        data: {
          obligationId: ob.id,
          type: "DEADLINE",
          message: `Invoice ${inv.invoiceNumber} review is overdue.`,
          severity: "HIGH",
        },
      });
    }
  }

  const upcomingRenewals = await prisma.iPRenewalWindow.findMany({
    where: { status: { in: ["UPCOMING", "ACTION_REQUIRED"] } },
    include: { ipAsset: true },
  });
  for (const r of upcomingRenewals) {
    const days = Math.round((r.deadlineDate.getTime() - Date.now()) / 86400000);
    if (days > 90 || days < 0) continue;
    const priority = days <= 30 ? "CRITICAL" : days <= 60 ? "HIGH" : "MEDIUM";
    const ob = await prisma.obligation.create({
      data: {
        type: "IP_RENEWAL",
        title: `Renew ${r.ipAsset.title}`,
        description: `${r.ipAsset.type.toLowerCase()} renewal due in ${days} days. Estimated portfolio value: $${(r.ipAsset.estimatedValue / 1e6).toFixed(2)}M.`,
        dueDate: r.deadlineDate,
        status: "PENDING",
        priority,
        assignedToId: pick([sarah.id, james.id]),
        companyId: company.id,
      },
    });
    await prisma.iPRenewalWindow.update({ where: { id: r.id }, data: { obligationId: ob.id } });

    if (priority === "CRITICAL") {
      await prisma.alert.create({
        data: {
          obligationId: ob.id,
          type: "RENEWAL",
          message: `${r.ipAsset.title} renewal due in ${days} days.`,
          severity: "CRITICAL",
        },
      });
    }
  }

  const reg1 = await prisma.obligation.create({
    data: {
      type: "REGULATORY",
      title: "SOX 404 Annual Compliance Review",
      description: "Annual compliance review of internal controls per Sarbanes-Oxley §404.",
      dueDate: daysAgo(8),
      status: "OVERDUE",
      priority: "CRITICAL",
      assignedToId: sarah.id,
      companyId: company.id,
    },
  });
  await prisma.alert.create({
    data: {
      obligationId: reg1.id,
      type: "DEADLINE",
      message: "SOX 404 compliance review is 8 days overdue.",
      severity: "CRITICAL",
    },
  });

  await prisma.obligation.create({
    data: {
      type: "REGULATORY",
      title: "EU AI Act — Phase 2 Readiness Filing",
      description: "Phase 2 implementation deadline for EU AI Act compliance documentation.",
      dueDate: daysAhead(45),
      status: "PENDING",
      priority: "HIGH",
      assignedToId: james.id,
      companyId: company.id,
    },
  });

  const overMatter = matters.find((m) => m.leak === "over");
  if (overMatter) {
    const ob = await prisma.obligation.create({
      data: {
        type: "BUDGET_REVIEW",
        title: `Budget overrun: ${overMatter.title}`,
        description: `Spend has exceeded matter budget. Re-baseline required.`,
        dueDate: daysAhead(7),
        status: "PENDING",
        priority: "HIGH",
        assignedToId: sarah.id,
        companyId: company.id,
      },
    });
    await prisma.alert.create({
      data: {
        obligationId: ob.id,
        type: "BUDGET_THRESHOLD",
        message: `${overMatter.title} is over budget.`,
        severity: "HIGH",
      },
    });
  }

  // Covenants
  console.log("Creating covenant documents + covenants...");

  const monthsAhead = (n: number) => {
    const d = new Date();
    d.setMonth(d.getMonth() + n);
    return d;
  };

  const covDoc1 = await prisma.covenantDocument.create({
    data: {
      title: "Senior Secured Credit Facility",
      documentType: "FACILITY_AGREEMENT",
      counterparty: "JPMorgan Chase",
      effectiveDate: monthsAgo(18),
      maturityDate: monthsAhead(42),
      principalAmount: 500_000_000,
      companyId: company.id,
    },
  });

  const covDoc2 = await prisma.covenantDocument.create({
    data: {
      title: "Revolving Credit Agreement",
      documentType: "REVOLVING_CREDIT",
      counterparty: "Bank of America",
      effectiveDate: monthsAgo(12),
      maturityDate: monthsAhead(48),
      principalAmount: 200_000_000,
      companyId: company.id,
    },
  });

  const covDoc3 = await prisma.covenantDocument.create({
    data: {
      title: "Subordinated Note Indenture",
      documentType: "INDENTURE",
      counterparty: "Goldman Sachs",
      effectiveDate: monthsAgo(24),
      maturityDate: monthsAhead(36),
      principalAmount: 150_000_000,
      companyId: company.id,
    },
  });

  const covenantDefs: Array<{
    doc: string;
    name: string;
    description: string;
    covenantType: string;
    testingFrequency: string;
    thresholdOperator?: string;
    thresholdValue?: number;
    unit?: string;
    complianceStatus: string;
    nextTestDate: Date;
  }> = [
    { doc: covDoc1.id, name: "Maximum Leverage Ratio", description: "Total Funded Debt to Consolidated EBITDA shall not exceed threshold at end of each fiscal quarter.", covenantType: "FINANCIAL", testingFrequency: "QUARTERLY", thresholdOperator: "LTE", thresholdValue: 3.5, unit: "RATIO", complianceStatus: "COMPLIANT", nextTestDate: daysAhead(18) },
    { doc: covDoc1.id, name: "Minimum Interest Coverage Ratio", description: "Consolidated EBITDA to Consolidated Interest Expense shall not fall below threshold.", covenantType: "FINANCIAL", testingFrequency: "QUARTERLY", thresholdOperator: "GTE", thresholdValue: 3.0, unit: "RATIO", complianceStatus: "AT_RISK", nextTestDate: daysAhead(18) },
    { doc: covDoc1.id, name: "Maximum Capital Expenditure", description: "Annual capital expenditures shall not exceed threshold in any fiscal year.", covenantType: "FINANCIAL", testingFrequency: "ANNUAL", thresholdOperator: "LTE", thresholdValue: 75_000_000, unit: "CURRENCY", complianceStatus: "COMPLIANT", nextTestDate: daysAhead(95) },
    { doc: covDoc2.id, name: "Minimum Current Ratio", description: "Current Assets to Current Liabilities shall not fall below threshold.", covenantType: "FINANCIAL", testingFrequency: "QUARTERLY", thresholdOperator: "GTE", thresholdValue: 1.25, unit: "RATIO", complianceStatus: "COMPLIANT", nextTestDate: daysAhead(18) },
    { doc: covDoc2.id, name: "Fixed Charge Coverage Ratio", description: "EBITDA minus CapEx to Fixed Charges shall not fall below threshold.", covenantType: "FINANCIAL", testingFrequency: "SEMI_ANNUAL", thresholdOperator: "GTE", thresholdValue: 1.1, unit: "RATIO", complianceStatus: "BREACHED", nextTestDate: daysAhead(8) },
    { doc: covDoc3.id, name: "Minimum Tangible Net Worth", description: "Consolidated Tangible Net Worth shall not fall below threshold at any time.", covenantType: "FINANCIAL", testingFrequency: "ANNUAL", thresholdOperator: "GTE", thresholdValue: 800_000_000, unit: "CURRENCY", complianceStatus: "COMPLIANT", nextTestDate: daysAhead(180) },
    { doc: covDoc1.id, name: "Deliver Audited Financial Statements", description: "Deliver audited annual financial statements within 90 days of fiscal year-end.", covenantType: "PERFORMANCE", testingFrequency: "ANNUAL", complianceStatus: "COMPLIANT", nextTestDate: daysAhead(75) },
    { doc: covDoc1.id, name: "Quarterly Compliance Certificate", description: "Deliver officer's compliance certificate within 45 days of each fiscal quarter-end.", covenantType: "PERFORMANCE", testingFrequency: "QUARTERLY", complianceStatus: "NOT_YET_TESTED", nextTestDate: daysAhead(12) },
    { doc: covDoc2.id, name: "Maintain Insurance Coverage", description: "Maintain insurance policies covering assets, business interruption, and D&O liability.", covenantType: "PERFORMANCE", testingFrequency: "ANNUAL", complianceStatus: "COMPLIANT", nextTestDate: daysAhead(200) },
    { doc: covDoc3.id, name: "Environmental Compliance Certification", description: "Certify compliance with all material environmental laws and regulations annually.", covenantType: "PERFORMANCE", testingFrequency: "ANNUAL", complianceStatus: "COMPLIANT", nextTestDate: daysAhead(160) },
  ];

  const createdCovenants: any[] = [];
  for (const def of covenantDefs) {
    const c = await prisma.covenant.create({
      data: {
        documentId: def.doc,
        name: def.name,
        description: def.description,
        covenantType: def.covenantType,
        testingFrequency: def.testingFrequency,
        thresholdOperator: def.thresholdOperator || null,
        thresholdValue: def.thresholdValue || null,
        unit: def.unit || null,
        complianceStatus: def.complianceStatus,
        nextTestDate: def.nextTestDate,
      },
    });
    createdCovenants.push({ ...c, _def: def });
  }

  const leverageCov = createdCovenants[0];
  const interestCov = createdCovenants[1];
  const capexCov = createdCovenants[2];
  const currentRatioCov = createdCovenants[3];
  const fixedChargeCov = createdCovenants[4];
  const netWorthCov = createdCovenants[5];

  const leverageHistory = [
    { q: "Q3 2024", v: 2.8, s: "COMPLIANT" },
    { q: "Q4 2024", v: 2.9, s: "COMPLIANT" },
    { q: "Q1 2025", v: 3.0, s: "COMPLIANT" },
    { q: "Q2 2025", v: 3.1, s: "COMPLIANT" },
    { q: "Q3 2025", v: 3.2, s: "AT_RISK" },
    { q: "Q4 2025", v: 3.1, s: "COMPLIANT" },
  ];
  for (let i = 0; i < leverageHistory.length; i++) {
    const h = leverageHistory[i];
    await prisma.covenantTestResult.create({
      data: { covenantId: leverageCov.id, testDate: monthsAgo(18 - i * 3), periodLabel: h.q, measuredValue: h.v, thresholdValue: 3.5, status: h.s },
    });
  }

  const interestHistory = [
    { q: "Q3 2024", v: 4.2, s: "COMPLIANT" },
    { q: "Q4 2024", v: 3.9, s: "COMPLIANT" },
    { q: "Q1 2025", v: 3.6, s: "COMPLIANT" },
    { q: "Q2 2025", v: 3.4, s: "COMPLIANT" },
    { q: "Q3 2025", v: 3.2, s: "AT_RISK" },
    { q: "Q4 2025", v: 3.15, s: "AT_RISK" },
  ];
  for (let i = 0; i < interestHistory.length; i++) {
    const h = interestHistory[i];
    await prisma.covenantTestResult.create({
      data: { covenantId: interestCov.id, testDate: monthsAgo(18 - i * 3), periodLabel: h.q, measuredValue: h.v, thresholdValue: 3.0, status: h.s },
    });
  }

  for (const h of [
    { q: "FY 2024", v: 62_000_000, s: "COMPLIANT" },
    { q: "FY 2025", v: 48_000_000, s: "COMPLIANT" },
  ]) {
    await prisma.covenantTestResult.create({
      data: { covenantId: capexCov.id, testDate: monthsAgo(h.q === "FY 2024" ? 12 : 0), periodLabel: h.q, measuredValue: h.v, thresholdValue: 75_000_000, status: h.s },
    });
  }

  for (const [i, h] of [
    { q: "Q1 2025", v: 1.72, s: "COMPLIANT" },
    { q: "Q2 2025", v: 1.68, s: "COMPLIANT" },
    { q: "Q3 2025", v: 1.65, s: "COMPLIANT" },
    { q: "Q4 2025", v: 1.65, s: "COMPLIANT" },
  ].entries()) {
    await prisma.covenantTestResult.create({
      data: { covenantId: currentRatioCov.id, testDate: monthsAgo(12 - i * 3), periodLabel: h.q, measuredValue: h.v, thresholdValue: 1.25, status: h.s },
    });
  }

  for (const h of [
    { q: "H1 2025", v: 1.25, s: "COMPLIANT", m: 6 },
    { q: "H2 2025", v: 1.05, s: "BREACHED", m: 0 },
  ]) {
    await prisma.covenantTestResult.create({
      data: { covenantId: fixedChargeCov.id, testDate: monthsAgo(h.m), periodLabel: h.q, measuredValue: h.v, thresholdValue: 1.1, status: h.s, notes: h.s === "BREACHED" ? "Waiver request submitted to BofA on Dec 15, 2025." : null },
    });
  }

  for (const h of [
    { q: "FY 2024", v: 1_100_000_000, s: "COMPLIANT", m: 12 },
    { q: "FY 2025", v: 1_200_000_000, s: "COMPLIANT", m: 0 },
  ]) {
    await prisma.covenantTestResult.create({
      data: { covenantId: netWorthCov.id, testDate: monthsAgo(h.m), periodLabel: h.q, measuredValue: h.v, thresholdValue: 800_000_000, status: h.s },
    });
  }

  for (const c of createdCovenants) {
    if (!c.nextTestDate) continue;
    const days = Math.round((c.nextTestDate.getTime() - Date.now()) / 86400000);
    if (days > 30 || days < 0) continue;
    const priority = days <= 7 ? "CRITICAL" : days <= 14 ? "HIGH" : "MEDIUM";
    const ob = await prisma.obligation.create({
      data: {
        type: "COVENANT",
        title: `Covenant test due — ${c.name}`,
        description: `Testing required. ${c._def.covenantType} covenant, ${c._def.testingFrequency.replace("_", " ").toLowerCase()} frequency.`,
        dueDate: c.nextTestDate,
        status: c._def.complianceStatus === "BREACHED" ? "ESCALATED" : "PENDING",
        priority: c._def.complianceStatus === "BREACHED" ? "CRITICAL" : priority,
        assignedToId: pick([sarah.id, james.id]),
        companyId: company.id,
      },
    });
    await prisma.covenant.update({ where: { id: c.id }, data: { obligationId: ob.id } });

    if (priority === "CRITICAL" || c._def.complianceStatus === "BREACHED") {
      await prisma.alert.create({
        data: {
          obligationId: ob.id,
          type: "COVENANT",
          message: c._def.complianceStatus === "BREACHED"
            ? `COVENANT BREACH — ${c.name} (Fixed Charge Coverage below 1.10x)`
            : `Covenant test due in ${days}d — ${c.name}`,
          severity: "CRITICAL",
        },
      });
    }
  }

  console.log("Done seeding ✓");
}
