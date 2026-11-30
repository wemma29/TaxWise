import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 text-xs sm:px-8">
          <p className="flex items-center gap-2 font-medium">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
            Educational use only — not tax advice or filing.
          </p>
          <Link to="/about" className="hidden items-center gap-1 text-primary-foreground/75 transition-colors hover:text-primary-foreground sm:flex">
            How TaxWise works
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-8">
        <Link to="/" aria-label="TaxWise AI home" className="flex shrink-0 items-center gap-2.5">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary font-serif text-lg font-bold text-primary-foreground shadow-sm">
            T
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-accent" />
          </span>
          <span className="font-serif text-lg font-bold tracking-tight text-primary sm:text-xl">
            TaxWise <span className="text-accent">AI</span>
          </span>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-0 text-xs font-medium sm:gap-2 sm:text-sm">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="whitespace-nowrap rounded-lg px-2 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-primary sm:px-3.5"
            activeProps={{ className: "bg-secondary text-primary" }}
          >
            Home
          </Link>
          <Link
            to="/tax-topics"
            className="whitespace-nowrap rounded-lg px-2 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-primary sm:px-3.5"
            activeProps={{ className: "bg-secondary text-primary" }}
          >
            Tax Topics
          </Link>
          <Link
            to="/about"
            className="whitespace-nowrap rounded-lg px-2 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-primary sm:px-3.5"
            activeProps={{ className: "bg-secondary text-primary" }}
          >
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <Link to="/" className="font-serif text-lg font-bold text-primary">
            TaxWise <span className="text-accent">AI</span>
          </Link>
          <p className="mt-1 text-sm text-muted-foreground">Clear tax education, grounded in official IRS sources.</p>
        </div>
        <div className="flex items-center gap-5 text-sm font-medium text-muted-foreground">
          <Link to="/tax-topics" className="transition-colors hover:text-primary">Tax Topics</Link>
          <Link to="/about" className="transition-colors hover:text-primary">About</Link>
        </div>
      </div>
    </footer>
  );
}
