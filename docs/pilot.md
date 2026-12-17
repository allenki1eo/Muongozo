# Muongozo pilot and release plan

The outcome Hanki should measure is whether someone can complete a similar task later without a trainer. Clicking through the highlighted steps once is practice.

## Release decisions

| Phase | What Hanki delivers | Evidence to move forward |
| --- | --- | --- |
| 1 · Practice | Three bilingual simulations, offline file, one live knowledge-base form guide | Automated checks plus observed use on real phones and shared PCs |
| 2 · Live help | One approved partner test portal, three low-risk browser tasks, stable control IDs and completion signals | Correct highlighting after layout changes, no private field values collected, guide pauses on missing or ambiguous controls |
| 3 · Trainer tools | Record safe interactions in a sandbox, edit both languages, approve and version each lesson | A trainer updates a changed step without engineering help and can roll back |
| 4 · Questions | Answer from reviewed manuals, show sources and resume the same step after a question | Local reviewers confirm explanations, unknown answers escalate, critical steps stay deterministic |
| 5 · Distribution | Approved embedded widget, narrow site permissions and Windows support where needed | Participating system owners review access, user can pause instantly, protected pages stay excluded |
| 6 · Organisations | Tenant isolation, roles, audit trails, hosting options and aggregate reporting | Privacy and security review, operator support plan, isolation and recovery tests, pilot buyer agrees to a paid rollout |

### First pilot

Start with ten volunteers using fictional data. Recruit both regular computer users and people who usually ask for help. Include at least one small Android phone, a shared Windows PC and an unreliable connection. Use the downloaded offline file on phones where possible. A file manager preview may not execute scripts. Check with a full browser. Do not ask people to change accessibility or restricted settings.

1. Ask each participant, in their preferred language, to save a draft for a completed task. Record baseline help needed and time to completion on the existing training process.
2. Let them use **Niongoze**. Observe where they pause, miss the pointer, confuse two labels or ask for a translation. Avoid explaining the answer.
3. Switch to **Nijaribu** with changed data. Record first-attempt outcome, hints, wrong choices, minutes and trainer interventions. Repeat on another topic if time permits.
4. Seven days later give a comparable fresh task without the guide on an approved training screen. A trainer verifies the result. Do not reuse the exact same answer order.
5. Ask in Kiswahili, “Ni hatua gani ilikuchanganya? Uliwezaje kujua kuwa umemaliza?” Ask English speakers which step was confusing and how they knew they were done.

Suggested initial targets are eight of ten completing independently on day seven, a 30% reduction in median trainer minutes, and zero unintended submissions. These are proposed thresholds, not results. Report missing follow-ups separately. Ten participants can uncover usability issues but cannot establish population-wide effectiveness.

| Random participant code | Device class | Task | Baseline trainer min | Guided trainer min | Solo hints / errors | Day 7 unaided | Blocker |
| --- | --- | --- | --- | --- | --- | --- | --- |

Keep observations separate from production accounts. Collect consent, avoid recordings, names and account details, set a deletion date and clear local progress between users. Stop if anyone is prompted for a real credential or asked to disable device protection.

### Bringing a live portal onboard

Use an approved staging environment with a system owner and one trainer. Select a reversible task such as locating a past document. Confirm the exact menu labels, expected states and roles. Define a versioned step with an approved control ID, instructions, reason, safe fallback and success signal. Compare explicit state instead of guessing from a URL. Never turn a model response into an arbitrary selector or an action. Pause at passwords, OTPs, payment approval, legally binding submissions and unknown screen versions. Keep a human support route available.

Use the in-product knowledge form as the first reference. Its coach receives booleans only and waits for a successful response containing a document ID. Before expanding to another site, design per-origin authentication, explicit allowed hosts, role checks, revocable sessions, data retention and an approved process for reviewing content changes. Validate language, device support and real workflow accuracy with the institution before using its name in a lesson.
