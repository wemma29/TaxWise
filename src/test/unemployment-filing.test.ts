import { describe, it, expect } from "vitest";
import { deflateSync } from "node:zlib";
import { MockLanguageModelV3 } from "ai/test";
import { rankIrsSources, searchIrs } from "@/lib/irs-sources.server";
import { usesDependentFilingChart } from "@/lib/tax-topics";
import { runAgentLoop } from "@/lib/agent-core.server";

const question = "I'm 24 years old, single, and nobody can claim me as a dependent. During 2026, I lost my job and received $8,000 in unemployment benefits. I also earned $4,000 from a part-time job later in the year. I received a Form 1099-G for my unemployment benefits, but no federal income tax was withheld. My employer withheld some federal income tax from my W-2 wages. Do I need to report my unemployment benefits on my federal tax return?";
const url = "https://www.irs.gov/pub/irs-pdf/p4012.pdf";
function pdf(pages: string[]) {
  const parts: Buffer[] = [Buffer.from("%PDF-1.7\n")];
  pages.forEach((text, i) => {
    const compressed = deflateSync(Buffer.from(`BT (${text}) Tj ET`, "latin1"));
    parts.push(Buffer.from(`${i + 1} 0 obj\n<</Filter/FlateDecode>>stream\n`), compressed, Buffer.from("\nendstream\nendobj\n"));
  });
  return new Uint8Array(Buffer.concat(parts));
}
const pages = [
  "Chart A \\226 For Most People Who Must File. AND at the end of 2026 you were. THEN file a return if your gross income was at least. Single under 65 $16,100. See Chart C and Chart D.",
  "Chart B \\226 For Children and Other Dependents. You must file a return if any of the following apply. Unearned income over $1,350.",
  "Chart C \\226 Other Situations When You Must File. You must file a return if any of the conditions below apply for 2026. Special taxes. HSA distributions. Net earnings from self-employment of at least $400. Advance premium tax credit payments.",
  "Chart C \\226 Other Situations When You Must File \\(cont'd\\). Chart D \\226 Who Should File. You had income tax withheld from your pay. File even if not required to claim withholding. Estimated payments and refundable credits.",
  "Later unrelated page",
];

describe("2026 unemployment reporting and general filing evidence", () => {
  it.each([question, "2026 unemployment benefits Form 1099-G taxable Schedule 1 withholding filing requirements", "unemployment compensation 2026"])("preserves complementary official sources for %s", (query) => {
    const ranked = rankIrsSources(query);
    for (const slug of ["tc418", "unemployment-compensation", "p505", "p4012.pdf"]) expect(ranked.some((r) => r.source.url.endsWith(slug))).toBe(true);
    expect(ranked.length).toBeLessThanOrEqual(6);
  });
  it("does not mistake negative claimability for being a dependent", () => {
    expect(usesDependentFilingChart(question)).toBe(false);
    expect(usesDependentFilingChart("2026 single taxpayer who cannot be claimed as a dependent filing requirements")).toBe(false);
    expect(usesDependentFilingChart("My parents are claiming me as a dependent; I have no dependents of my own")).toBe(true);
  });
  it("retrieves the 2026 $16,100 general threshold, $400 exception and withholding-refund section, not dependent thresholds", async () => {
    const result = await searchIrs(question, async (input) => String(input) === url
      ? new Response(pdf(pages))
      : new Response("<main>2026<h2>Unemployment Compensation</h2>Live unemployment compensation taxable income Form 1099-G Box 1 benefits Box 4 federal income tax withheld Schedule 1 attached to Form 1040.</main>"));
    const chart = result.results.find((s) => s.url === url);
    expect(chart).toBeDefined();
    expect(chart?.excerpt.match(/Single under 65 \$([\d,]+)/)?.[1]).toBe("16,100");
    expect(chart?.excerpt.match(/self-employment of at least \$([\d,]+)/)?.[1]).toBe("400");
    expect(chart?.excerpt).not.toContain("$1,350");
    expect(chart?.excerpt).not.toContain("Later unrelated page");
    expect(result.errors).toEqual([]);
  });
  it.each([2, 3])("withholds incomplete filing-chart evidence when required section %s is missing", async (missingIndex) => {
    const result = await searchIrs(question, async (input) => String(input) === url
      ? new Response(pdf(pages.filter((_, i) => i !== missingIndex)))
      : new Response("<main>unemployment benefits taxable income</main>"));
    expect(result.results.some((s) => s.url === url)).toBe(false);
    expect(result.errors.some((e) => e.includes("p4012.pdf") && e.includes("not found"))).toBe(true);
  });
  it("does not fetch future filing charts for a 2025 reporting question", () => {
    const ranked = rankIrsSources("2025 unemployment compensation Schedule 1 withholding");
    expect(ranked.some((r) => r.source.url.endsWith("i1040gi"))).toBe(true);
    expect(ranked.slice(0, 4).some((r) => r.source.url === url)).toBe(false);
  });
  it("extracts the live Publication 505 unemployment section instead of keyword-heavy indexes", async () => {
    const result = await searchIrs("2026 unemployment withholding", async (input) => String(input).endsWith("p505")
      ? new Response(`<main>2026 ${"unemployment withholding index ".repeat(300)}<h3>Unemployment Compensation</h3><p>Live section marker 8349. Box 1 benefits. Box 4 federal income tax withheld.</p><h3>Federal Payments</h3><p>Unrelated marker 9473.</p></main>`)
      : new Response("", { status: 503 }));
    const source = result.results.find((s) => s.url.endsWith("p505"));
    expect(source?.excerpt).toContain("8349");
    expect(source?.excerpt).not.toContain("9473");
  });
  it("basic wage-plus-benefit arithmetic cannot execute or request the capital-gain calculator", async () => {
    let step = 0, calculations = 0;
    const model = new MockLanguageModelV3({ doStream: async () => {
      const retrieve = step++ === 0;
      return { stream: new ReadableStream({ start(c) {
        c.enqueue({ type: "stream-start", warnings: [] });
        if (retrieve) c.enqueue({ type: "tool-call", toolCallId: "irs", toolName: "search_irs", input: JSON.stringify({ query: question }) });
        else {
          c.enqueue({ type: "text-start", id: "answer" });
          c.enqueue({ type: "text-delta", id: "answer", delta: `[VERIFIED] $8,000 unemployment + $4,000 wages = $12,000 gross income, below the retrieved $16,100 general filing threshold. Other filing requirements may apply. File to claim withholding; exact tax/refund is undetermined. ${url}` });
          c.enqueue({ type: "text-end", id: "answer" });
        }
        c.enqueue({ type: "finish", finishReason: { unified: retrieve ? "tool-calls" : "stop", raw: retrieve ? "tool_calls" : "stop" }, usage: { inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 1, text: 1, reasoning: 0 } } });
        c.close();
      } }) };
    } });
    const result = await runAgentLoop({ question, model,
      search: async () => ({ results: [{ title: "Publication 4012", url, excerpt: pages.slice(0, 4).join(" ") }], errors: [] }),
      calculate: () => { calculations++; throw new Error("No capital-gain calculator for gross income addition"); },
    });
    expect(result.verified).toBe(true);
    expect(result.iterations).toBe(2);
    expect(result.trace.filter((t) => t.type === "tool_call").map((t) => t.tool)).toEqual(["search_irs"]);
    expect(result.continuation).toBeUndefined();
    expect(result.calculation).toBeUndefined();
    expect(calculations).toBe(0);
  });
});