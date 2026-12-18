# Muongozo by Hanki

A Kiswahili-first digital tutor. Practise a task, understand each decision and repeat it with different data. The public Academy needs no account, extension, subscription, microphone, AI key or access to another app.

## Phase 9 · Muongozo Studio

Sign in to **/workplace** as a trainer or administrator for the learner dashboard, connector catalog, visual rehearsal, support queue and per-version pilot checks. Run `npm run offline` and open **build/Muongozo-Studio-9.html** to explore the same controls with fictional data. Start with **Catalog → Dispatch register**. See the [walkthrough and deployment rehearsal](docs/studio-workplace.md). Download and open the [remaining roadmap and pilot calculator](docs/Muongozo-Roadmap.html) in a browser.

## Phase 8 · Muongozo Knowledge

Run `npm run offline`, open **build/Muongozo-Brain.html** and select **Ninawezaje kuona rekodi ya mzigo wa Moshi?**. Compare the cited text with the warehouse guide. Then ask **Ninaombaje likizo?** to try an unsupported request.

In **Workplace → Knowledge**, trainers import documents, FAQs or captions. Administrators approve passages and can enable optional AI explanations per organization. Learners can pair with a related guide or ask a trainer in **Support**. See the [setup, data boundaries and pilot checks](docs/knowledge.md). The server needs Poppler's `pdftotext` for PDFs and the PDF integration test.

## Phase 7 · Muongozo Copilot

Open [Copilot](http://localhost:3000/copilot.html) or run `npm run offline` and open **build/Muongozo-Copilot.html**. Ask **Nataka kuandaa taarifa ya mwezi**. Select the suggested guide and choose October deliberately. Follow the return pointer, select November and ask **Kwa nini 42?**. The three simulated tasks support optional device memory, local voice on compatible devices and explicit task changes.

In Workplace, a learner can find published guides, check individual progress by version and pair with an approved site. The SDK supports a floating panel, bilingual questions and marked return buttons. [Read the integration and field checks](docs/connectors.md#muongozo-copilot). Connected guides still require owner-installed controls and a new pairing for each attempt.

## Phase 6 · Teach Muongozo

After `npm run offline`, open **build/Muongozo-Connector.html**. Select **Teach Muongozo → Anza kurekodi → Deliveries → View record → Hakiki → Hariri**. Edit the bilingual instructions and select **Jaribu kama mwanafunzi**. Ask **Kwa nini?** during replay. The local preview works offline and resets when you reload.

For a connected pilot, follow the [trainer walkthrough](docs/connectors.md#teach-a-task-by-demonstration). A trainer can demonstrate up to 12 steps in a marked web app. Workplace holds the proposal for review. An administrator publishes the saved draft. Local suggestions work without a key. Optional server-side AI drafts text only. Recheck the guide when the connector reports a changed control.

## Phase 5 · Workplace and app connectors

Try the [warehouse example](http://localhost:3000/connector-example.html) or open **build/Muongozo-Connector.html** after `npm run offline`. Choose **Anza mazoezi → Deliveries → View record**. The sample works without an account and sends no progress data.

For a connected pilot, enable the private operator preview below, create an organization under [/dashboard/enterprise](http://localhost:3000/dashboard/enterprise), then use its administrator key at [/workplace](http://localhost:3000/workplace). Open **Connectors** to register an approved website. The [installation guide](docs/connectors.md) includes a separate inventory site, the app contract, onboarding, data boundaries and current limitations. The hosted pilot requires a single persistent Node process. Use fictional data.

## Phase 4 · Muongozo Intelligence

Open [Live](http://localhost:3000/live) or the offline Live file. Type **Nataka kupata risiti yangu ya mwezi wa Novemba** and press Enter. Choose **Documents**, then deliberately choose **October 2026**. Ask **Kwa nini Novemba?** or **Sioni kitufe**. Use **Nionyeshe** to bring the correct control into view. You decide when to click.

A local phrase matcher recognises the three built-in tasks and retrieves reviewed explanations. Studio previews, hosted lessons and new learner exports also accept questions about their current step. No AI key is required. Speech input is optional and needs local browser support. [Try the acceptance checks and read about limitations](docs/intelligence.md).

## Phase 3 · Studio

Trainers can demonstrate a procedure in Hanki Desk, edit the Kiswahili and English guidance, rehearse the lesson and release a learner copy. Try **Documents → November 2026 → View receipt**. The recorder accepts only approved transitions in the fictional workspace.

After installing dependencies, run `npm run offline` and open **build/Muongozo-Studio.html** in a full browser. For a hosted pilot, enable the private operator preview below and visit [/dashboard/studio](http://localhost:3000/dashboard/studio). Anyone with a published link can see its active lesson. See [the trainer guide](docs/studio.md) for sharing, restoring and withdrawing lessons.

## Phase 2 · Live guidance

Open [Hanki Desk](http://localhost:3000/live) after starting the app, or choose **Niongoze kwenye mfumo** in the Academy. Try finding the November receipt, saving a work report draft, or bookmarking an Excel class. The coach follows the controls in a working demonstration portal, recovers from wrong turns and pauses on protected screens. It uses reviewed local instructions and needs no account.

Run `npm run offline` to create the self-contained editions. Open **build/Muongozo-Live.html** for the live guide. See [the walkthrough and host contract](docs/live-guidance.md) before integrating any other site.

## Phase 1 · Academy

Use Node 22 or 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [the Academy](http://localhost:3000). Start with **Utendaji kazi**, follow **Niongoze**, try a wrong answer, and select **Kwa nini?** for the reason behind the step. **Nijaribu** uses a different task and hides the pointer. Portal labels remain in English, as they often do when someone explains software in Kiswahili.

| Practice portal | Guided task | Independent check |
| --- | --- | --- |
| Staff | Save a progress draft for books registered | Record lesson plans prepared without submitting |
| Tax | Find a paid September receipt | Find an October receipt and reject a pending record |
| Banking | Spot a different recipient | Spot an extra zero and cancel |

All screens and names are fictional. These are examples of skills, not instructions for the live PEPMIS, IDRAS or bank interfaces. There are no actual tax, banking, reporting or identity operations.

### Offline delivery

Run `npm run offline` to build **build/Muongozo-Academy.html**. Open the file in a browser with JavaScript enabled. Its embedded code and styles come from the same sources as the web app. It has no external resources or API calls. The Next.js web page requires a connection for its initial load. Read-aloud uses a compatible local voice when available. The guide always remains visible.

Progress is optional browser storage under `muongozo.academy.v1`. It includes language, selected lesson and mode, step, mistake and hint counts. Use **Futa maendeleo** on a shared device. If the browser blocks storage, progress remains in memory until reload. A local file may receive a different storage area after a move or rename.

## Private operator preview

The server-side demo is off by default. For local development set `MUONGOZO_OPERATOR_PASSWORD` in .env.local to a unique 20–128 character printable ASCII password without spaces, such as the output of `openssl rand -hex 32`. Restart the server and sign in as **operator** at [/dashboard/knowledge](http://localhost:3000/dashboard/knowledge). Use only localhost or a private HTTPS environment. The browser may remember HTTP Basic credentials. Close the private browser session when finished.

Select **Niongoze · Guide me**. The host form exposes only completion flags to its coach. The user controls editing and saving. A failed save leaves the text intact. A successful save writes a real document to the preview server. Use sample content only. A single local filesystem backs this preview, with data under `data/` or `MUONGOZO_DATA_DIR`. This is unsuitable for shared tenancy or ephemeral storage.

The separate [/embed](http://localhost:3000/embed) chat preview requires the operator sign-in and a server-side `ANTHROPIC_API_KEY`. Messages and relevant document snippets go to the provider. Voice input in this private chat is browser-dependent and may use an external recognition service. The Academy and knowledge form guide never need that key.

### Migration from the experimental extension

This changes deployment behaviour. The old README described an earlier version. The dashboard is now under /dashboard, resolving its previous conflict with /. The old public script is preserved as legacy-widget.js outside the served directory. Remove old tags and disable the experimental extension in any test browser. The root manifest, kb/, src/content.js, src/workflows.js and extension/ are reference prototypes only. Do not install them for this pilot. The operator APIs remain private. The new connector uses a separate, paired bridge. Legacy widget keys and cross-site embeds remain disabled. Rotate any previously exposed credentials before reusing an environment. The preview does not confer production approval for live systems.

## Verification

```sh
npm run typecheck
npm run lint
npm run offline
npm run build
npx playwright install chromium
npm test
```

Alternatively set CHROMIUM_PATH to an installed Chromium executable. Tests use two isolated local production servers on ports 3176 and 3177 with synthetic credentials and temporary documents. No AI provider is contacted. See [the pilot plan](docs/pilot.md) for field checks and subsequent phases.
