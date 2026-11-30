import { useState } from "react";
import { Calculator, Check, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { validateCapitalGain, usd, type CapitalGainInputs } from "@/lib/capital-gain";

export function CalculationApproval({ inputs, busy, onDecision }: {
  inputs: CapitalGainInputs; busy: boolean;
  onDecision: (approved: boolean, inputs?: CapitalGainInputs) => void;
}) {
  const [draft, setDraft] = useState({ purchasePrice: String(inputs.purchasePrice), sellingPrice: String(inputs.sellingPrice), basisAdjustment: String(inputs.basisAdjustment ?? 0), sellingFees: String(inputs.sellingFees ?? 0) });
  const [error, setError] = useState("");
  const labels = { purchasePrice: "Purchase price (USD)", sellingPrice: "Selling price (USD)", basisAdjustment: "Basis adjustment (USD, signed)", sellingFees: "Selling fees (USD)" };
  function approve() {
    try {
      if (Object.values(draft).some((v) => !v.trim())) throw new Error("Complete all amounts; enter 0 for no adjustment or fees.");
      const data = validateCapitalGain(Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, Number(v)])));
      setError("");
      onDecision(true, data);
    } catch (e) { setError(e instanceof Error ? e.message : "Check the amounts."); }
  }
  return (
    <section role="region" aria-label="Calculation approval" className="overflow-hidden rounded-2xl border border-accent/30 bg-card shadow-soft">
      <div className="flex items-start gap-3 border-b border-border bg-accent-soft/50 px-5 py-5 sm:px-6">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Calculator className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-serif text-xl font-bold text-primary">Review your capital gain/loss calculation</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Check or edit the amounts below. Nothing is calculated until you approve.</p>
        </div>
      </div>
      <div className="p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {(Object.keys(labels) as (keyof typeof labels)[]).map((name) => (
            <label key={name} className="text-sm font-medium text-foreground">
              {labels[name]}
              <input
                type="number"
                step="0.01"
                value={draft[name]}
                disabled={busy}
                onChange={(e) => setDraft({ ...draft, [name]: e.target.value })}
                className="mt-2 w-full rounded-xl border border-input bg-background px-3.5 py-3 text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
              />
            </label>
          ))}
        </div>
        <div className="mt-5 rounded-xl bg-primary p-4 text-primary-foreground">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/65">Calculation formula</p>
          <p className="mt-2 break-words text-sm leading-relaxed">Capital gain/loss = (selling price − selling fees) − (purchase price + basis adjustment)</p>
          <p className="mt-3 break-words border-t border-primary-foreground/15 pt-3 font-mono text-sm text-primary-foreground/85">
            ({usd(Number(draft.sellingPrice))} − {usd(Number(draft.sellingFees))}) − ({usd(Number(draft.purchasePrice))} + {usd(Number(draft.basisAdjustment))})
          </p>
        </div>
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-accent" />
          Not tax owed. Calculation awaiting approval.
        </p>
        {error && <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row">
          <Button type="button" variant="outline" onClick={() => onDecision(false)} disabled={busy} className="h-11 rounded-xl px-5">
            <X />
            Cancel calculation
          </Button>
          <Button type="button" onClick={approve} disabled={busy} className="h-11 rounded-xl px-5 font-semibold">
            <Check />
            Approve calculation
          </Button>
        </div>
      </div>
    </section>
  );
}
