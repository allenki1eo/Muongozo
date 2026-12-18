# Muongozo Studio · Phase 9

Studio is the staff view inside Workplace. The Phase 3 standalone lesson authoring tool remains available. This release uses the existing single-process private pilot with fictional data. It is intended for a supervised rehearsal.

## Try it in five minutes

Run `npm run offline` and open **build/Muongozo-Studio-9.html** in a browser. No sign-in or connection is needed. The sample accounts, tickets, sessions and approvals live only in memory. Reload to reset. The offline preview cannot issue keys, pair, record, install scripts, test a real app or publish to a server.

1. Select **Unanswered questions**. Reply in Kiswahili to the sample stock question and check that it leaves the queue. Use **Knowledge** to add a reusable FAQ after confirming the answer with the app owner. Resolving a ticket does not automatically publish the answer.
2. Open **Catalog → Dispatch register → Create connector draft**. Use the prefilled fictional origin in the preview. Open **Edit bilingual guide**, test both languages and simulate the two buttons. Try moving the second step up and restoring it. Change an instruction, save it and review both languages before simulating publication.
3. **Readiness** should still show a pending staff test for this version. A simulation only tests the route and copy. **People** lets you change the display name, colour and optional tutor name.
4. In **Overview**, vary the trainer minutes. All example results are fictional. The selected period and assumptions reset when you leave the tab.

## Hosted handoff

The operator provisions organizations at `/dashboard/enterprise`. Sign in to `/workplace` with a separate account per person. Follow [pilot configuration](connectors.md) and [source approval](knowledge.md).

| Role | Responsibilities |
| --- | --- |
| Operator | Create workspaces, review membership and connector totals, privately deliver the initial administrator key. |
| Administrator | Register an exact origin, issue or revoke access, set the identity, review both languages and publish or pause. |
| Trainer | Record a route, revise a draft, rehearse, curate sources, answer requests and test a published version with sample data. |
| Learner | Choose an approved guide, pair, ask a question, optionally share it and check personal progress. |

**Catalog** creates a disabled draft from a server-owned template. Warehouse uses the included example on the Workplace origin. Stock lookup matches `examples/inventory.html`. Dispatch is a template requiring a matching host implementation. For a different workflow use **Connectors → Connect my own web app**. One workflow version and origin form one connector. Registration never modifies another website. Only use owner-approved staging sites. No PEPMIS, IDRAS or bank connection is included.

Use **Installation and screen map** to get both scripts for a custom site. Compare every marked control and destination against the route after reordering. Save the draft. An administrator reviews it and publishes it in the isolated test workspace. Publishing can immediately expose a guide to all active learners in that workspace. Keep learner access disabled until checks are complete. A new release ends previous pairing codes and sessions. Check linked knowledge sources for outdated guide versions.

Pair as staff, complete the actual test route, then refresh Workplace. The staff check requires a completion by a currently active staff member for that connector and version. A successful run cannot prove a site is still unchanged. Pause on a control mismatch or unexpected disclosure. Review the host, correct and republish the guide, and repeat the test. Confirm the phone and desktop behavior manually.

## How to interpret the dashboard

- Time uses start dates in East Africa Time, including the current calendar day. Refresh to load new events. The completion fraction counts completed learner attempts over all learner starts in that window, including retries. Active learners are distinct learner accounts that started a session. Staff runs and simulations are excluded.
- Each step groups by connector, release and step number. A request counts once per session and step even after resolution. Unfinished means the attempt last reported that step and has no completion. It may still be active. The SDK does not count every wrong click.
- The queue covers all dates. Unanswered questions count unresolved knowledge tickets. Only explicitly shared question text is visible. Searches that never become requests are outside this metric.
- Estimated net minutes equal learner completions multiplied by the difference in trainer minutes per completion, less setup minutes. Enter actual setup and ongoing editing time once per comparison period. Support time should be included in assisted minutes. Repeated sessions can overstate the benefit. Validate with the independent pilot scorecard.
- The deployment checks are observations. They do not enforce publication, attest to infrastructure readiness or replace a partner review.

## Deployment rehearsal and rollback

Use one private HTTPS Node process with a persistent directory selected by `MUONGOZO_DATA_DIR`. Keep operator credentials server-side. Decide who can access the directory and backups. Use a separate staging store for every rehearsal. Never expose it as web content. Leave external model providers disabled until explicitly reviewed.

Before an upgrade, stop writes, record the deployed version and take a protected snapshot of the complete directory. Restore a copy in an isolated environment with the matching build. Check counts and verify roles, organization boundaries, draft visibility, pairing, pause and revocation using test accounts. Restoring a snapshot can also restore old sessions and grants. Keep the instance isolated until credentials and active codes have been invalidated and checked. If validation fails, stop the release and restore the previously verified application and matching data together. Record any lost writes. Do not use this file-backed pilot for multi-instance deployment.

For the next decisions and field measurement sheet open [Muongozo-Roadmap.html](Muongozo-Roadmap.html) locally.
