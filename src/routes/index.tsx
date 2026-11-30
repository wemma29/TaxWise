import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileText,
  LoaderCircle,
  MessageSquareText,
  Search,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { runTaxAgent, MAX_ITERATIONS, type AgentResult } from "@/lib/agent.functions";
import { Button } from "@/components/ui/button";
import { CalculationApproval } from "@/components/calculation-approval";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { usd, type CapitalGainInputs } from "@/lib/capital-gain";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TaxWise AI — Personal Tax Research, Grounded in IRS Sources" },
      { name: "description", content: "Understand personal federal tax rules through clear answers, official IRS sources, and transparent research steps." },
      { property: "og:title", content: "TaxWise AI — Let's make sense of your taxes" },
      { property: "og:description", content: "A professional tax education assistant with IRS-grounded answers, accessible citations, and transparent research." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SAMPLE = "If I sell stock after holding it for two years, is the gain long-term?";

const SUGGESTIONS = [
  {
    title: "W-2 and Employment Income",
    description: "Understand wages, withholding, and common employment income forms.",
    question: "How are W-2 wages reported, and how does federal income tax withholding work?",
    icon: Briefcase,
  },
  {
    title: "Freelance and Self-Employment",
    description: "Explore business income, expenses, and self-employment tax basics.",
    question: "How do I report freelance income and allowable business expenses if I did not receive a 1099?",
    icon: Wallet,
  },
  {
    title: "Investments and Capital Gains",
    description: "Learn about holding periods, gains, losses, and investment reporting.",
    question: SAMPLE,
    icon: TrendingUp,
  },
  {
    title: "Filing Requirements",
    description: "Check the rules that determine whether a federal return is required.",
    question: "What determines whether I need to file a federal income tax return?",
    icon: FileCheck2,
  },
];

function Index() {
  const run = useServerFn(runTaxAgent);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<AgentResult | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [activeQuestion, setActiveQuestion] = useState("");

  async function submit(e?: FormEvent) {
    e?.preventDefault();
    if (!q.trim()) return setErr("Please enter a tax question.");
    setLoading(true); setErr(null); setRes(null); setActiveQuestion(q.trim());
    try {
      const r = (await run({ data: { question: q } }));
      if (r.error) setErr(r.error);
      setRes(r);
    } catch (e) {
      setErr((e as Error).message || "Something went wrong.");
    } finally { setLoading(false); }
  }

  async function decide(approved: boolean, inputs?: CapitalGainInputs) {
    if (!res?.pendingApproval || loading) return;
    setLoading(true); setErr(null);
    try {
      const r = await run({ data: { question: activeQuestion, approval: { token: res.pendingApproval.token, approved, inputs } } });
      if (r.error) setErr(r.error);
      setRes(r);
    } catch (e) { setErr(e instanceof Error ? e.message : "The approval could not be processed."); }
    finally { setLoading(false); }
  }

  function chooseQuestion(question: string) {
    setQ(question);
    setErr(null);
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    composerRef.current?.focus();
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main>
        <section className="border-b border-border bg-hero">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent-soft px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Personal federal tax education
              </div>
              <h1 className="mt-5 max-w-2xl font-serif text-4xl font-bold leading-tight tracking-tight text-primary sm:text-5xl lg:text-6xl">
                Let&apos;s make sense of your <span className="text-accent">taxes.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                TaxWise AI helps you understand federal tax rules through clear explanations and official IRS sources — with the evidence always within reach.
              </p>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-foreground">
                <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent" />Official IRS sources</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent" />Transparent research</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent" />Clear citations</span>
              </div>
            </div>

            <aside className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-7" aria-label="How TaxWise AI researches">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Search className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-primary">Research you can follow</p>
                  <p className="text-xs text-muted-foreground">From your question to the IRS evidence</p>
                </div>
              </div>
              <ol className="mt-6 space-y-5">
                {[
                  ["Ask in your own words", "Share only the facts relevant to your question."],
                  ["Review the IRS evidence", "See the sources used and whether the answer is verified."],
                  ["Understand the explanation", "Read a clear answer with the research trail available."],
                ].map(([title, description], index) => (
                  <li key={title} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">{index + 1}</span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-accent" />
                No account or sensitive personal information needed.
              </div>
            </aside>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8" aria-labelledby="topics-heading">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">Explore a starting point</p>
              <h2 id="topics-heading" className="mt-1 font-serif text-2xl font-bold text-primary">What would you like to understand?</h2>
            </div>
            <p className="text-sm text-muted-foreground">Choose a topic to fill in a starter question.</p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUGGESTIONS.map((suggestion) => {
              const Icon = suggestion.icon;
              return (
                <button
                  key={suggestion.title}
                  type="button"
                  disabled={loading || Boolean(res?.pendingApproval)}
                  onClick={() => chooseQuestion(suggestion.question)}
                  className="group rounded-2xl border border-border bg-card p-5 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-soft disabled:pointer-events-none disabled:opacity-50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-accent-soft group-hover:text-accent">
                      <Icon className="h-5 w-5" />
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                  </div>
                  <h3 className="mt-4 font-semibold leading-snug text-primary">{suggestion.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{suggestion.description}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 pb-14 sm:px-8" aria-labelledby="ask-heading">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <div className="flex items-center gap-3 border-b border-border px-5 py-4 sm:px-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <MessageSquareText className="h-5 w-5" />
              </span>
              <div>
                <h2 id="ask-heading" className="font-semibold text-primary">Ask TaxWise AI</h2>
                <p className="text-xs text-muted-foreground">Personal federal tax questions, answered with IRS research</p>
              </div>
            </div>
            <form onSubmit={submit}>
              <label htmlFor="q" className="sr-only">Your tax question</label>
              <textarea
                ref={composerRef}
                id="q"
                value={q}
                disabled={loading || Boolean(res?.pendingApproval)}
                onChange={(e) => setQ(e.target.value)}
                rows={2}
                maxLength={1000}
                placeholder="Ask about filing requirements, income, deductions, credits, or investments…"
                style={{ resize: "none" }}
                className="min-h-24 w-full bg-transparent px-5 py-5 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/75 focus:ring-0 disabled:opacity-60 sm:px-6"
              />
              <div className="flex flex-col gap-3 border-t border-border bg-muted/45 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <Button
                  type="button"
                  variant="link"
                  disabled={loading || Boolean(res?.pendingApproval)}
                  onClick={() => chooseQuestion(SAMPLE)}
                  className="h-auto justify-start whitespace-normal p-0 text-left text-xs text-muted-foreground underline-offset-4 hover:text-accent sm:text-sm"
                >
                  Try the stock holding-period example
                </Button>
                <Button type="submit" disabled={loading || Boolean(res?.pendingApproval)} className="h-11 rounded-xl px-5 font-semibold shadow-sm">
                  {loading ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
                  {loading ? "Researching…" : "Ask TaxWise AI"}
                </Button>
              </div>
            </form>
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            Educational tool only — not tax filing or professional advice. Never enter your SSN or other sensitive personal information.
          </p>

          {err && <div role="alert" className="mt-6 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm leading-relaxed text-destructive">{err}</div>}

          {activeQuestion && (
            <section className="mt-9 space-y-5" aria-label="Tax research conversation" aria-live="polite">
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-5 py-4 text-primary-foreground shadow-card sm:max-w-[75%]">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary-foreground/60">You</p>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed sm:text-base">{activeQuestion}</p>
                </div>
              </div>

              {loading && (
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary font-serif text-sm font-bold text-primary-foreground">T</span>
                  <div className="flex items-center gap-3 rounded-2xl rounded-tl-md border border-border bg-card px-5 py-4 text-sm text-muted-foreground shadow-card">
                    <LoaderCircle className="h-4 w-4 animate-spin text-accent" />
                    Searching IRS.gov and drafting an answer (max {MAX_ITERATIONS} iterations)…
                  </div>
                </div>
              )}

              {res?.pendingApproval && <CalculationApproval key={res.pendingApproval.token} inputs={res.pendingApproval.inputs} busy={loading} onDecision={decide} />}

              {res && !res.error && (
                <>
                  {!res.pendingApproval && (
                    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary font-serif text-sm font-bold text-primary-foreground">T</span>
                          <div>
                            <h2 className="font-semibold text-primary">TaxWise AI</h2>
                            <p className="text-xs text-muted-foreground">Research answer</p>
                          </div>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${res.verified ? "bg-accent-soft text-accent" : "bg-muted text-muted-foreground"}`}>
                          {res.verified ? <CheckCircle2 className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                          {res.verified ? "Grounded in IRS sources" : "Not verified"}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap px-5 py-6 leading-7 text-card-foreground sm:px-6">{res.answer}</p>
                    </article>
                  )}

                  {res.calculation && (
                    <div className="rounded-2xl border border-accent/25 bg-accent-soft p-5 sm:p-6">
                      <div className="flex items-center gap-2 text-accent">
                        <Calculator className="h-5 w-5" />
                        <h3 className="font-semibold text-primary">Calculated capital {res.calculation.classification}: {usd(Math.abs(res.calculation.gainOrLoss))}</h3>
                      </div>
                      <p className="mt-3 break-words rounded-lg bg-card p-3 font-mono text-sm text-foreground">{res.calculation.formula}</p>
                      <p className="mt-3 text-sm text-muted-foreground">Capital gain/loss only — not tax owed.</p>
                    </div>
                  )}

                  {res.sources.length > 0 && (
                    <section aria-labelledby="sources-heading" className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
                      <div className="flex items-center justify-between gap-3">
                        <h3 id="sources-heading" className="flex items-center gap-2 font-semibold text-primary">
                          <BookOpen className="h-5 w-5 text-accent" />
                          IRS sources
                        </h3>
                        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">{res.sources.length} cited</span>
                      </div>
                      <ul className="mt-4 space-y-3">
                        {res.sources.map((s) => (
                          <li key={s.url}>
                            <a href={s.url} target="_blank" rel="noreferrer" className="group flex items-start gap-3 rounded-xl border border-border bg-background p-4 transition-colors hover:border-accent/40 hover:bg-accent-soft/40">
                              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                              <span className="min-w-0 flex-1">
                                <span className="block font-medium leading-snug text-primary group-hover:text-accent">{s.title}</span>
                                <span className="mt-1 block break-all text-xs leading-relaxed text-muted-foreground">{s.url}</span>
                              </span>
                              <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-accent" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  <details className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                    <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-primary transition-colors hover:bg-secondary sm:px-6">
                      Execution trace — {res.iterations} / {MAX_ITERATIONS} iterations{res.stoppedByGuard ? " (stopped by guard)" : ""}
                    </summary>
                    <ol className="space-y-3 border-t border-border bg-muted/30 p-4 text-xs sm:p-5">
                      {res.trace.map((t, i) => (
                        <li key={i} className="rounded-xl border border-border bg-card p-3">
                          <span className="font-semibold uppercase tracking-wide text-accent">{t.type.replace("_", " ")}</span>
                          {"iteration" in t && <span className="ml-2 text-muted-foreground">iter {t.iteration}</span>}
                          <pre className="mt-2 whitespace-pre-wrap break-words font-mono leading-relaxed text-foreground">
                            {t.type === "input" ? t.question : "text" in t ? t.text : "args" in t ? t.args : t.result}
                          </pre>
                        </li>
                      ))}
                    </ol>
                  </details>
                </>
              )}
            </section>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
