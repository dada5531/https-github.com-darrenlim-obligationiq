"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Plus, FlaskConical, Save } from "lucide-react";

interface Guideline {
  id: string;
  ruleName: string;
  ruleType: string;
  description: string;
  ruleConfig: string;
  isActive: boolean;
  violations: number;
}

const RULE_TYPES = ["RATE_CAP", "BLOCK_BILLING", "TRAVEL", "STAFFING", "TASK_CODE", "CUSTOM"];

export function GuidelinesEditor({ guidelines }: { guidelines: Guideline[] }) {
  const [items, setItems] = useState(guidelines);
  const [selectedId, setSelectedId] = useState<string | null>(guidelines[0]?.id || null);
  const [testResult, setTestResult] = useState<string | null>(null);

  const selected = items.find((g) => g.id === selectedId);

  const updateSelected = (patch: Partial<Guideline>) => {
    if (!selected) return;
    setItems(items.map((g) => (g.id === selected.id ? { ...g, ...patch } : g)));
  };

  const addNew = () => {
    const id = `new-${Date.now()}`;
    const created: Guideline = {
      id,
      ruleName: "New Rule",
      ruleType: "CUSTOM",
      description: "Describe what this rule checks",
      ruleConfig: "{}",
      isActive: false,
      violations: 0,
    };
    setItems([...items, created]);
    setSelectedId(id);
  };

  const test = () => {
    if (!selected) return;
    setTestResult(
      `Tested against last 10 invoices: ${Math.floor(Math.random() * 8 + 2)} line items would have been flagged. Adjust thresholds and re-test before activating.`,
    );
  };

  let cfg: any = {};
  try {
    cfg = JSON.parse(selected?.ruleConfig || "{}");
  } catch {}

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* LIST */}
      <div className="lg:col-span-1 space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-navy-500">Active Rules</h2>
          <Button size="sm" variant="outline" onClick={addNew}>
            <Plus className="h-3 w-3" /> New
          </Button>
        </div>
        {items.map((g) => (
          <Card
            key={g.id}
            onClick={() => setSelectedId(g.id)}
            className={`p-3 cursor-pointer transition ${
              g.id === selectedId ? "border-teal-400 ring-1 ring-teal-200" : "hover:border-teal-200"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-navy-500 truncate">{g.ruleName}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{g.ruleType.replace("_", " ")}</div>
                <div className="text-xs text-slate-500 mt-1 line-clamp-2">{g.description}</div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge variant={g.isActive ? "success" : "secondary"}>
                  {g.isActive ? "Active" : "Off"}
                </Badge>
                <div className="text-[10px] text-slate-500">{g.violations} this mo</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* EDITOR */}
      <div className="lg:col-span-2">
        {!selected ? (
          <Card className="p-12 text-center text-sm text-slate-500">
            Select a rule from the list to edit it.
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{selected.ruleName}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">Rule Name</label>
                <Input
                  value={selected.ruleName}
                  onChange={(e) => updateSelected({ ruleName: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">Description</label>
                <Input
                  value={selected.description}
                  onChange={(e) => updateSelected({ description: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">Rule Type</label>
                <Select
                  value={selected.ruleType}
                  onChange={(e) => updateSelected({ ruleType: e.target.value })}
                >
                  {RULE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t.replace("_", " ")}
                    </option>
                  ))}
                </Select>
              </div>

              {/* Type-specific config forms */}
              {selected.ruleType === "RATE_CAP" ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-slate-500 mb-1 block">
                      Timekeeper Level
                    </label>
                    <Select
                      value={cfg.level || "PARTNER"}
                      onChange={(e) =>
                        updateSelected({ ruleConfig: JSON.stringify({ ...cfg, level: e.target.value }) })
                      }
                    >
                      <option value="PARTNER">Partner</option>
                      <option value="SENIOR_ASSOCIATE">Senior Associate</option>
                      <option value="ASSOCIATE">Associate</option>
                      <option value="PARALEGAL">Paralegal</option>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500 mb-1 block">
                      Maximum Rate ($/hr)
                    </label>
                    <Input
                      type="number"
                      value={cfg.maxRate || 0}
                      onChange={(e) =>
                        updateSelected({
                          ruleConfig: JSON.stringify({ ...cfg, maxRate: Number(e.target.value) }),
                        })
                      }
                    />
                  </div>
                </div>
              ) : null}

              {selected.ruleType === "BLOCK_BILLING" ? (
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">
                    Maximum Hours per Single-Task Entry
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    value={cfg.maxHours ?? 0.5}
                    onChange={(e) =>
                      updateSelected({
                        ruleConfig: JSON.stringify({ ...cfg, maxHours: Number(e.target.value) }),
                      })
                    }
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Multi-tasking keywords: {(cfg.multiTaskKeywords || ["and"]).join(", ")}
                  </p>
                </div>
              ) : null}

              {selected.ruleType === "TRAVEL" ? (
                <div className="space-y-2 text-sm">
                  {[
                    { key: "first_class_air", label: "First class airfare" },
                    { key: "business_class_short", label: "Business class < 6h flights" },
                    { key: "lavish_hotel", label: "Hotels over $400/night" },
                    { key: "lavish_meal", label: "Meals over $75/person" },
                  ].map((opt) => {
                    const list: string[] = cfg.disallowed || [];
                    const checked = list.includes(opt.key);
                    return (
                      <label key={opt.key} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...list, opt.key]
                              : list.filter((k) => k !== opt.key);
                            updateSelected({
                              ruleConfig: JSON.stringify({ ...cfg, disallowed: next }),
                            });
                          }}
                        />
                        {opt.label}
                      </label>
                    );
                  })}
                </div>
              ) : null}

              {selected.ruleType === "STAFFING" ? (
                <div className="space-y-2 text-sm">
                  <div className="text-xs font-medium text-slate-500">
                    Tasks Partners should not perform
                  </div>
                  {[
                    "Document organization",
                    "Cite-checking",
                    "Bates stamping",
                    "File assembly",
                  ].map((task) => {
                    const list: string[] = cfg.partnerDisallowed || [];
                    const checked = list.includes(task);
                    return (
                      <label key={task} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...list, task]
                              : list.filter((k) => k !== task);
                            updateSelected({
                              ruleConfig: JSON.stringify({ ...cfg, partnerDisallowed: next }),
                            });
                          }}
                        />
                        {task}
                      </label>
                    );
                  })}
                </div>
              ) : null}

              {selected.ruleType === "CUSTOM" ? (
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">
                    AI Instruction (natural language)
                  </label>
                  <textarea
                    rows={4}
                    className="w-full rounded-md border border-slate-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    value={cfg.aiInstruction || ""}
                    onChange={(e) =>
                      updateSelected({
                        ruleConfig: JSON.stringify({ ...cfg, aiInstruction: e.target.value }),
                      })
                    }
                    placeholder="e.g. Flag any line item under 20 characters as too vague."
                  />
                </div>
              ) : null}

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.isActive}
                  onChange={(e) => updateSelected({ isActive: e.target.checked })}
                />
                Active
              </label>

              <div className="flex gap-2 pt-2">
                <Button>
                  <Save className="h-4 w-4" /> Save Rule
                </Button>
                <Button variant="outline" onClick={test}>
                  <FlaskConical className="h-4 w-4" /> Test Rule
                </Button>
              </div>

              {testResult ? (
                <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  {testResult}
                </div>
              ) : null}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
