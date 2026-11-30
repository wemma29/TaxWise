<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Agent loop lives in src/lib/agent-core.server.ts with injected model/search so the 3-step guard is unit-testable (src/test/agent-guard.test.ts); agent.functions.ts only wires the real gateway model; IRS retrieval stays server-side in src/lib/irs-sources.server.ts.
- Capital gains arithmetic lives in a pure validated integer-cent utility; only the approved SDK tool executor invokes it, so model text cannot substitute for an actual calculation.
- Approval continuation uses SDK toolApproval and encrypted, expiring stateless transcripts with a cumulative model-step budget; browser edits cannot reset the production guard or forge tool results. Continuations are not saved across reloads; deterministic duplicate requests may repeat the same approved calculation, never a financial transaction.
- Topic classification is a pure shared utility; server retrieval filters categorized IRS sources before live fetches, and the agent uses those signals for material-fact follow-ups without adding client conversation storage.
- Personal self-employment queries use a shared signal and complementary IRS reporting/profit/Schedule C/SE sources (up to six per search); this prevents incidental keywords from replacing necessary evidence with unrelated income pages.
- Official IRS PDFs are streamed server-side (src/lib/pdf-text.server.ts) only until all requested chart sections are found; retrieval selects general or dependent filing charts from claimability signals, keeps whole sections, and reports any missing section as a retrieval error, never catalog text.
- Unemployment retrieval preserves complementary official reporting, withholding and year-specific filing sources before lexical ranking so a narrow query cannot crowd out necessary evidence.
