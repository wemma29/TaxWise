import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Calculator, CheckCircle2, Search, ShieldCheck } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About TaxWise AI — Transparent, IRS-Grounded Tax Education" },
      { name: "description", content: "Learn how TaxWise AI researches personal federal tax questions, presents IRS citations, and protects calculation approval." },
      { property: "og:title", content: "About TaxWise AI — Transparent Tax Education" },
      { property: "og:description", content: "See how TaxWise AI combines clear explanations, official IRS sources, and visible research safeguards." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="border-b border-border bg-hero">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">About TaxWise AI</p>
            <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold tracking-tight text-primary sm:text-5xl">Tax education with the evidence in view.</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">TaxWise AI is an educational research assistant for personal federal tax questions. It is designed to help you understand rules, not replace a tax professional or file a return.</p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { icon: Search, title: "Research", text: "Your question guides a focused search across configured official IRS sources." },
              { icon: BookOpen, title: "Verify", text: "Answers are labeled based on retrieved evidence, with IRS citations available to inspect." },
              { icon: CheckCircle2, title: "Understand", text: "The answer explains the rule while the execution trace shows the research steps taken." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="rounded-2xl border border-border bg-card p-6 shadow-card">
                  <Icon className="h-6 w-6 text-accent" />
                  <h2 className="mt-4 font-serif text-xl font-bold text-primary">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </article>
              );
            })}
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-7" aria-labelledby="safeguards-heading">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-accent" />
                <h2 id="safeguards-heading" className="font-serif text-2xl font-bold text-primary">Built-in safeguards</h2>
              </div>
              <ul className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">
                <li className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />Insufficient IRS support remains clearly marked “Not verified.”</li>
                <li className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />Research is limited to a maximum of three model steps per question, including an approval continuation.</li>
                <li className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />The execution trace keeps tool activity and iteration counts visible.</li>
              </ul>
            </section>

            <section className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-7" aria-labelledby="calculator-heading">
              <div className="flex items-center gap-3">
                <Calculator className="h-6 w-6 text-accent" />
                <h2 id="calculator-heading" className="font-serif text-2xl font-bold text-primary">Calculation approval</h2>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Capital gain or loss calculations pause for your review. You can edit the purchase price, selling price, basis adjustment, and selling fees before approving or canceling.</p>
              <p className="mt-4 rounded-xl bg-accent-soft p-4 text-sm leading-relaxed text-foreground">The result is a capital gain or loss only — never a claim about the exact tax you owe.</p>
            </section>
          </div>

          <section className="mt-10 rounded-2xl bg-primary p-6 text-primary-foreground shadow-soft sm:p-8" aria-labelledby="limitations-heading">
            <h2 id="limitations-heading" className="font-serif text-2xl font-bold">Know the limits</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-primary-foreground/75">TaxWise AI covers general personal federal tax education using its configured IRS sources. It does not provide filing services, financial accounts, or individualized professional advice. Never enter an SSN or other sensitive personal information.</p>
            <Button asChild variant="secondary" className="mt-6 h-11 rounded-xl px-5 font-semibold">
              <Link to="/">Start a research question <ArrowRight /></Link>
            </Button>
          </section>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
