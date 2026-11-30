import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeDollarSign, Briefcase, FileCheck2, Receipt, TrendingUp, Users, Wallet } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/tax-topics")({
  head: () => ({
    meta: [
      { title: "Tax Topics — TaxWise AI" },
      { name: "description", content: "Explore personal federal tax topics including filing, income, deductions, credits, and investments with TaxWise AI." },
      { property: "og:title", content: "Explore Personal Federal Tax Topics — TaxWise AI" },
      { property: "og:description", content: "Start learning about common federal tax rules with guidance grounded in official IRS sources." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TaxTopics,
});

const TOPICS = [
  { icon: FileCheck2, title: "Filing requirements", description: "Learn how income, filing status, age, and dependency can affect whether a federal return is required.", example: "What determines whether I need to file a federal return?" },
  { icon: Users, title: "Filing status and dependents", description: "Explore filing-status categories, dependent rules, and how family circumstances can affect a return.", example: "What are the federal filing status options?" },
  { icon: Briefcase, title: "W-2 and employment income", description: "Understand wages, employment forms, withholding, and how earned income is generally reported.", example: "How are W-2 wages and withholding reported?" },
  { icon: Wallet, title: "Freelance and self-employment", description: "Research gig income, allowable expenses, Schedule C, and self-employment tax fundamentals.", example: "How is freelance income reported without a 1099?" },
  { icon: TrendingUp, title: "Investments and capital gains", description: "Learn about holding periods, capital gains and losses, and common investment-reporting rules.", example: "When is a stock gain considered long-term?" },
  { icon: Receipt, title: "Deductions and personal credits", description: "Explore common deductions and credits, their eligibility rules, and their effect on a federal return.", example: "What is the difference between a deduction and a tax credit?" },
];

function TaxTopics() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="border-b border-border bg-hero">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">Tax topics</p>
            <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold tracking-tight text-primary sm:text-5xl">A clearer starting point for federal tax rules.</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">Explore common personal tax areas, then ask TaxWise AI a question in your own words. Every research answer is checked against retrieved IRS evidence.</p>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8" aria-label="Available tax topics">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {TOPICS.map((topic) => {
              const Icon = topic.icon;
              return (
                <article key={topic.title} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card transition-shadow hover:shadow-soft">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent"><Icon className="h-5 w-5" /></span>
                  <h2 className="mt-5 font-serif text-xl font-bold text-primary">{topic.title}</h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{topic.description}</p>
                  <div className="mt-5 rounded-xl bg-secondary p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Example question</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-secondary-foreground">{topic.example}</p>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl bg-primary p-6 text-primary-foreground shadow-soft sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="font-serif text-2xl font-bold">Have a question of your own?</h2>
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/70">Ask about a personal federal tax rule and review the IRS sources behind the answer.</p>
            </div>
            <Button asChild variant="secondary" className="h-11 shrink-0 rounded-xl px-5 font-semibold">
              <Link to="/">Ask TaxWise AI <ArrowRight /></Link>
            </Button>
          </div>
          <p className="mt-6 flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
            <BadgeDollarSign className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            TaxWise AI provides general education, not individualized tax advice or tax filing. Complex circumstances may require a qualified tax professional.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
