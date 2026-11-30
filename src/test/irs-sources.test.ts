import { describe, it, expect } from "vitest";
import { IRS_CATALOG, rankIrsSources, searchIrs } from "@/lib/irs-sources.server";
import { identifyTaxTopics, isSelfEmploymentQuestion, TAX_TOPICS } from "@/lib/tax-topics";

const cases = [
  ["filing_status", "What are the five filing statuses?", "/filing/filing-status"],
  ["dependents", "What are the qualifying child and qualifying relative dependent tests?", "/dependents"],
  ["income", "Is unemployment compensation taxable income?", "/unemployment-compensation"],
  ["deductions", "How do itemized deductions on Schedule A compare to the standard deduction?", "/i1040sca"],
  ["credits", "How do American Opportunity and Lifetime Learning education credits differ?", "/education-credits-aotc-and-llc"],
  ["investments", "Explain capital loss limitations and carryforwards", "/i1040sd"],
] as const;

describe("categorized official IRS retrieval", () => {
  it("retains all previous sources and covers all six categories with unique official URLs", () => {
    expect(IRS_CATALOG).toHaveLength(41);
    expect(new Set(IRS_CATALOG.map((s) => s.url)).size).toBe(41);
    for (const topic of TAX_TOPICS) expect(IRS_CATALOG.some((s) => s.categories.includes(topic))).toBe(true);
    for (const s of IRS_CATALOG) expect(new URL(s.url).origin).toBe("https://www.irs.gov");
    for (const slug of ["tc409", "p550", "p544", "p551", "tc701", "tc559", "tc404", "tc703", "digital-assets", "tc501", "tc751", "tc451", "i1040gi", "about-form-1099-g"]) {
      expect(IRS_CATALOG.some((s) => s.url.endsWith(slug))).toBe(true);
    }
  });
  it.each(cases)("routes %s questions to relevant live-fetched sources", async (topic, question, slug) => {
    expect(identifyTaxTopics(question)).toContain(topic);
    const ranked = rankIrsSources(question);
    expect(ranked.some((r) => r.source.url.endsWith(slug))).toBe(true);
    const fetched: string[] = [];
    const r = await searchIrs(question, async (url) => {
      fetched.push(String(url));
      return new Response(`<main><h2>Unemployment Compensation</h2><p>${question} Live evidence marker 4821 with relevant requirements and limitations.</p></main>`);
    });
    expect(r.results.length).toBeGreaterThan(0);
    expect(fetched).toEqual(ranked.map((r) => r.source.url));
    expect(r.results.every((s) => s.excerpt.includes("4821"))).toBe(true);
    expect(r.results.every((s) => s.categories.some((t) => identifyTaxTopics(question).includes(t)))).toBe(true);
  });
  it("does not retrieve unrelated pages based on generic tax words", async () => {
    let calls = 0;
    const r = await searchIrs("Explain the federal tax rules for Martian teleportation permits", async () => { calls++; return new Response(""); });
    expect(r.results).toEqual([]);
    expect(calls).toBe(0);
  });
  it("records real HTTP failures without substituting catalog text as evidence", async () => {
    const r = await searchIrs("filing status", async () => new Response("unavailable", { status: 503 }));
    expect(r.results).toEqual([]);
    expect(r.errors.length).toBeGreaterThan(0);
    expect(r.errors.every((e) => e.includes("HTTP 503"))).toBe(true);
  });
  it("excludes investment publications from a focused filing-status question", () => {
    expect(rankIrsSources("Can I use head of household filing status?").every((r) => r.source.categories.includes("filing_status"))).toBe(true);
  });
  it("excludes unrelated credits from a focused education-credit question", () => {
    const ranked = rankIrsSources("American Opportunity Tax Credit Lifetime Learning Credit education tuition enrollment");
    expect(ranked.some((r) => r.source.url.endsWith("education-credits-aotc-and-llc"))).toBe(true);
    expect(ranked.some((r) => r.source.url.endsWith("adoption-credit"))).toBe(false);
  });
  it("routes a 2025 unemployment reporting question to both the unemployment page and the 2025 Schedule 1 instructions", async () => {
    const question = "I received $8,000 in unemployment compensation during 2025 and had no federal income tax withheld. Is it taxable, and where do I report it on my federal tax return?";
    expect(identifyTaxTopics(question)).toContain("income");
    const ranked = rankIrsSources(question);
    expect(ranked.some((r) => r.source.url.endsWith("/unemployment-compensation"))).toBe(true);
    expect(ranked.some((r) => r.source.url.endsWith("i1040gi"))).toBe(true);
    const r = await searchIrs(question, async () => new Response("<main><h2>Unemployment Compensation</h2><p>Unemployment compensation is taxable income. You should receive a Form 1099-G showing in box 1 the total unemployment compensation paid to you in 2025. Report this amount on Schedule 1 (Form 1040), line 7.</p></main>"));
    expect(r.results.map((s) => s.url)).toEqual(ranked.map((x) => x.source.url));
    expect(r.results.every((s) => s.excerpt.includes("1099-G"))).toBe(true);
  });
  it.each([
    ["Must I report freelance translation paid in cash through Zelle without a 1099?", "gig-economy-tax-center"],
    ["How do I report W-2 wages and freelance income?", "tc401"],
    ["Where do I report freelance income on Schedule C?", "schedule-c-schedule-se"],
    ["Are business expenses and supplies deductible from freelance income?", "i1040sc"],
    ["How do I figure freelance net profit from income minus expenses?", "self-employed-individuals-tax-center"],
    ["What is the $400 self-employment filing threshold for Schedule SE?", "schedule-c-schedule-se"],
    ["Do I need estimated tax payments for self employment income?", "tc306"],
  ])("routes personal freelance rule %s to its official evidence", (query, slug) => {
    expect(isSelfEmploymentQuestion(query)).toBe(true);
    expect(identifyTaxTopics(query)).toContain("income");
    expect(rankIrsSources(query).some((r) => r.source.url.endsWith(slug))).toBe(true);
  });
  it("retrieves complementary live evidence for the exact mixed-income scenario instead of unemployment and dependent pages", async () => {
    const query = "I'm 21 years old, single, and nobody can claim me as a dependent. During 2026, I earned $5,000 working part-time at a restaurant (W-2 income) and $7,000 doing freelance translation work paid through Zelle and cash. I received no 1099. I spent $500 on supplies and other expenses related to the translation work. Do I need to report both sources of income, and do I owe taxes?";
    const ranked = rankIrsSources(query);
    for (const slug of ["gig-economy-tax-center", "self-employed-individuals-tax-center", "schedule-c-schedule-se", "i1040sc"]) {
      expect(ranked.some((r) => r.source.url.endsWith(slug))).toBe(true);
    }
    expect(ranked.every((r) => !/1099-g|unemployment|p4012|i1040gi/.test(r.source.url))).toBe(true);
    expect(ranked.length).toBeLessThanOrEqual(6);
    const fetched: string[] = [];
    const result = await searchIrs(query, async (url) => {
      fetched.push(String(url));
      return new Response("<main>Live freelance evidence 9724: report cash income without a 1099. Subtract business expenses from income for net profit. Schedule C and Schedule SE net earnings of $400 or more.</main>");
    });
    expect(fetched).toEqual(ranked.map((r) => r.source.url));
    expect(result.results).toHaveLength(ranked.length);
    expect(result.results.every((r) => r.excerpt.includes("9724"))).toBe(true);
  });
  it("does not substitute catalog rules when freelance sources fail", async () => {
    const result = await searchIrs("freelance cash no 1099 net profit schedule se", async () => new Response("unavailable", { status: 503 }));
    expect(result.results).toEqual([]);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors.every((e) => e.includes("HTTP 503"))).toBe(true);
  });
});