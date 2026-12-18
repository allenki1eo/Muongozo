# Connect your web app to Muongozo

Hanki Technologies · Workplace pilot · Web connector v1

Muongozo highlights actions in a site you control. The site signals which screen is ready and marks the buttons a guide may reference. Your existing app remains responsible for permissions, business rules, data and navigation. Start with a read-only task in a test environment.

## Muongozo Copilot

Start with **copilot.html** in the extracted kit. The standalone version in **build/Muongozo-Copilot.html** also works in airplane mode. Open it in a browser that runs JavaScript. The fictional Hanki Desk contains three exercises.

| Try | What to check |
| --- | --- |
| Ask “Nataka kuandaa taarifa ya mwezi” | Select the suggested task and follow the purple outline to **Taarifa za mwezi**. Deliberately select **Oktoba 2026**. Choose **Nionyeshe pa kurudi**, use the highlighted return button and select **Endelea**. The guide should still be on step two. |
| Choose **Novemba 2026** and ask “Kwa nini 42?” | The reviewed answer explains 24 cartons in Shinyanga plus 18 in Moshi. The draft is an exercise. Nothing is submitted. |
| Ask “Nataka risiti ya mafuta” mid-task | Confirm **Badili kazi** to change tasks, or **Baki hapa** to stay. In the receipts list, ask “Kiasi gani?” before opening the fuel receipt. |
| Switch to English and ask “I need a receipt and a report” | Both choices appear. Only your selection starts a guide. Try “Check stock” for the third exercise. |
| Select **Sehemu binafsi** during a task | The panel clears the question, stops voice and pauses. Return to the supported screen and resume explicitly. |

**Practice memory.** The demo uses memory for the open page. On a personal device, opt in to **Kumbuka maendeleo kwenye kifaa hiki** to retain completed step counts and completions by task ID. Reopen the same file, then select the unfinished task to continue. Use **Futa historia** or uncheck the option to clear this data. File storage depends on the browser. On a shared device leave the option off and close the page between users.

**Workplace.** Sign in with a learner key and go to **Connectors**. Search in either language. Search uses the published title and bilingual instructions, so include familiar names for the task. The list shows the account's attempts, completions and most recent step for the current published version. Refresh after practice. Select **Pata msimbo** and pair inside the approved site. Begin each connected attempt at the starting screen. Switching to another connected guide requires its own code. Signing out does not erase the organization's existing training records.

**Voice.** Choose **Ongea** or **Speak**, review the dictated words and submit them manually. **Sikiliza** or **Listen** reads the prompt, instruction or answer using an available local voice. Dictation requires a secure browser context, permission and an installed on-device recognition pack for sw-TZ or en-US. There is no cloud fallback. Voice availability varies by browser and language. Type when unavailable. Never dictate credentials. Verify on real devices with both languages before a rollout.

**How matching works.** The SDK compares words and bilingual synonyms locally. Questions about reasons, location, progress and the previous step use the current guide. The practice app also includes task-specific answers. Unknown requests can produce no matches or imperfect suggestions. The learner chooses what to start. The SDK never clicks a business control. It sends no question text, audio or transcripts to Workplace. Host scripts remain part of the trust boundary. Review any session replay or analytics tools installed on a partner site.

### Bring Copilot into your app

Update your self-hosted **muongozo.js**. The Workplace setup now uses `floating: true`. Existing inline panels remain supported. Keep the slot outside the app root and avoid stacking containers that can clip the panel. Leave room for the panel or minimize it to reach a control. **Show me** focuses a control and can collapse the panel if it overlaps the target.

For recovery, mark one visible, enabled return button per destination in the current view. The two destination attributes must agree. The user still activates the button. On success the host must restore the expected screen ID. Returning never increments progress.

```html
<button type="button" data-mz-return="months" data-mz-next="months">Back to months</button>
```

**copilot.html** shows how to build a local simulator with `Muongozo.copilot`. Each guide has a distinct `task-` key, bilingual titles, optional aliases, ordered steps and a final screen. Each step may include `answers` with curated terms and bilingual text. Only supply `resumePractice` for a simulator where restoring a screen has no business side effects. Version the app ID when task meanings change. Never put an unpublished or confidential guide into a client-side bundle. For connected apps always use the registered `Muongozo.mount` integration below.

## Start without a server

Extract the starter kit and open **inventory.html** in a full browser. Select **Anza mazoezi**, then **View stock**. The kit ships with a practice version of **muongozo-setup.js**. Both this example and **connector-example.html** run locally without accounts. To test your own single-page app, copy both scripts, adapt the guide text and IDs in the practice setup file, then mark your matching elements as shown in section 3. Use fictional data. To enable the hosted dashboard, replace the practice setup file with the one generated by Workplace.

In the repository, run `npm run offline` to assemble the same starter folder under `build/connector-kit`.

## Teach a task by demonstration

**Try it offline.** Open **connector-example.html** in the extracted kit or the standalone warehouse file. Choose **Teach Muongozo → Anza kurekodi → Deliveries → View record → Hakiki → Hariri**. Change the Kiswahili instruction or reason, then select **Jaribu kama mwanafunzi**. Ask **Kwa nini?** and try **Nibonyeze wapi?**. The guide waits for you to act. This preview stays in the open page. Reloading discards edits. If you adapt the practice setup, implement `resetPractice(firstScreen)` to return your sample workspace to the recording's starting point.

**Use Workplace.** The host must first install the Phase 6 connector and mark a safe workflow as described below. A trainer can then create new guides for the marked controls without writing code.

1. Register the connector. In Workplace select **Connectors → Get training code** as a trainer or administrator. Teaching is available before the first publication. Each code lasts five minutes. The training session lasts up to 30 minutes. Use one editor at a time.
2. Open the approved staging app on its starting screen. Enter the training code in the panel and choose **Connect → Start recording** in English. Demonstrate the task normally. Each confirmed screen change adds a step. Press Escape to interrupt. Undo requires manually returning to the previous screen. Cancel discards the current demonstration. It cannot undo an action in the host.
3. Select **Review → Send to Workplace**, then **Refresh** in Workplace. This sends the ordered screen, control and destination IDs, plus the mismatch details described above. Use static names like `list`, never identifiers containing customer, employee, account or transaction information. A submitted recording stays separate from the draft and live lesson. Changing the draft during recording invalidates the training session.
4. Check the route and select **Review in editor**. Replace generic suggestions with the exact visible label and a reason in both languages. Save the draft. **Discard recording** keeps the saved draft. Only an administrator can publish. Verify every step and the final screen against sample data before enabling the lesson.
5. Reload the approved app at the first screen and use a fresh learner pairing code. Ask **Why?** or **Where do I click?**. The panel matches a small set of phrases on the device and uses the reviewed step text. It does not send the question. An explanation may send a hint event. Teaching sessions do not count as learner attempts.

### Optional AI suggestions

Local suggestions are always available. To enable the separate staff request, configure both `ANTHROPIC_API_KEY` and `MUONGOZO_TEACH_MODEL` on the server and restart it. Authorize external processing with the app owner first. **Suggest bilingual text with AI** sends only the recorded route IDs with a fixed instruction to Anthropic. Provider charges may apply. The model can suggest instructions and reasons only. It cannot change the recorded controls or publish anything. If the service fails, use the original local proposal. Check both languages for misleading instructions and missing context.

### When the host changes

Set `data-mz-next` to the expected destination on a marked button. During replay, a missing, ambiguous or unusable target or a conflicting declared destination pauses the guide. After 650 ms on the expected, non-private screen, a persistent mismatch ends the connected attempt and sends the step index, reason and optional replacement ID. Mark a replacement with `data-mz-replaces="old-id"` only after reviewing its meaning. A trainer sees the first warning for that step after refreshing Workplace. No automatic remapping occurs. Pause the guide, verify the host, update the draft and republish to clear the warning. Other learners can still start the published guide until it is paused.

These checks use marked IDs and control state. Changes to wording, business meaning or layout can require manual review even if the same button still exists. New pages, full reloads, native apps and steps involving private data remain outside this pilot.

## Pick the right integration

| Your system | First step |
| --- | --- |
| HTML, PHP, Laravel or another server-rendered site | Add the two scripts and the marked controls to a page. Keep the first workflow on that page using in-page updates. |
| React, Next.js, Vue or another single-page app | Load the SDK once, keep the host container mounted and update the screen attribute when the new view is ready. |
| Site maintained by another vendor | Give this guide and the example to its owner. Until the vendor can make the changes, use a standalone training lesson. |
| Native Android app, desktop software or a third-party portal | This release has no native or cross-app connector. Use a simulator while arranging a supported integration. Never disable phone protection to make a lesson run. |

An API alone cannot highlight a button. The web connector needs cooperation from the user interface. No database connection, APK, browser extension, screen capture, password to the host system or Android Accessibility Service is required by the connector.

## 1. Run Muongozo

Use the Muongozo repository with Node 22 or 24. Set `MUONGOZO_OPERATOR_PASSWORD` privately in `.env.local` to a unique 20–128 character printable ASCII string without spaces. Generate a value with `openssl rand -hex 32`. Never put it in a website script. Choose a private persistent `MUONGOZO_DATA_DIR` for a hosted pilot.

```sh
npm ci
npm run build
npm run start -- -H 127.0.0.1 -p 3000
```

1. Open `http://127.0.0.1:3000/dashboard/enterprise` as **operator**, create a test organization and securely retain the first administrator key. This key appears once.
2. Sign in at `http://127.0.0.1:3000/workplace` with the administrator key. In **People**, issue separate trainer and learner keys and select a brand colour. Use separate browser profiles for separate users. Sign-in replaces that account's earlier session.
3. For an immediate demo select **Connectors → Try Hanki Warehouse on this server → Register connector**. Check **Review and publish**, verify both languages and select **Publish and enable**. For an independent website, follow the next section instead.
4. A learner opens **Connectors**, gets a fresh code, opens the approved app and pastes it into the Muongozo panel. The warehouse sample includes an **Open warehouse** link. The member key stays in Workplace.
5. Choose **Kwa nini?** for an explanation or **Omba msaada wa mkufunzi** for a real internal support request. A trainer refreshes **Support**, assists the learner through an agreed channel, then marks the ticket resolved. No external message or notification is sent.

## 2. Connect a second website

In **Connectors → Connect my own web app**, register the example below. This setup exercises two local servers. The generated setup file pins the connector to its Muongozo server.

| Field | Example |
| --- | --- |
| Guide name | Check stock |
| Exact app origin | `http://127.0.0.1:8080` |
| Workflow ID and version | `inventory-v1` |
| Step 1 screen and control | `home` and `open` |
| Maelekezo | Chagua “View stock” kuona bidhaa zilizopo. |
| Instruction | Choose “View stock” to check available goods. |
| Kwa nini? | Hakiki idadi ya katoni zilizopo kabla ya kuagiza zaidi. |
| Why? | Check the carton count before ordering more. |
| Finish screen ID | `done` |

Save the bilingual draft. Under **Installation and screen map**, download **muongozo.js** and **muongozo-setup.js**. The latter is generated for your registered app. It holds public IDs and an origin. It contains no pairing code or member key.

Put those two files beside **inventory.html** from the kit or the repository's **examples** directory. From that directory run

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Review the instructions and controls with the app owner, then publish the test guide. Sign in to Workplace as the learner, get a pairing code, and open `http://127.0.0.1:8080/inventory.html`. Paste the code, connect and choose **View stock**. The guide confirms completion when the host displays the stock and changes the screen to `done`. Refresh **Overview** to check the session.

For your own website replace the sample address with its exact HTTPS origin, including the port if applicable. Omit paths, queries and trailing slashes. HTTP is accepted only on localhost or 127.0.0.1. The registered app origin and the Muongozo server address have separate purposes. A phone's localhost refers to that phone. Use HTTPS hosts reachable by the phone for a device pilot.

## 3. Mark your existing controls

Host the scripts on your site. Keep the slot outside the monitored workspace. The SDK attaches its own panel to that slot.

```html
<script defer src="/muongozo.js"></script>
<script defer src="/muongozo-setup.js"></script>
<aside id="guide"></aside>
<main id="workspace" data-mz-app="inventory-v1" data-mz-screen="home">
  <button type="button" data-mz-control="open" data-mz-next="done">View stock</button>
</main>
```

In the existing handler, after the next view has loaded successfully, update the screen. For a failed request leave the current screen unchanged.

```js
document.getElementById('workspace').dataset.mzScreen = 'done';
```

For React or Next.js, load only the SDK and use the exact mount call from **Installation and screen map → Single-page framework setup** inside an effect after the script and the two nodes are ready. Use `return () => guide.destroy()` for cleanup. Render `data-mz-screen` from confirmed view state. Avoid mounting twice. A page reload or unmount ends this in-memory guide and requires a fresh code.

- Each guide has 1–12 ordered steps. Use unique screen IDs including the final screen. IDs start with a lower-case letter and contain up to 40 lower-case letters, digits or hyphens. Change the workflow version when the app's screen meanings change.
- Mark one visible, enabled `button type="button"` per target in the root. Keep the next view and target ready when setting its screen ID. The guide expects a click and the declared next screen within six seconds. Missing, duplicate, blocked, unexpected or private controls pause it. Return to the last supported screen and resume explicitly.
- Keep authentication, payment, signature and submission screens outside the guided area. Mark the root with `data-mz-private` before rendering any sensitive content. Remove that attribute only after leaving the protected view. Password, OTP and card autocomplete fields also stop guidance. The fallback check cannot identify every sensitive field.
- If your app uses a content security policy, have the owner review same-origin scripts, the connection to the exact Muongozo origin at `/bridge`, and the SDK's injected panel styles. Test in staging without weakening a live site's policy.

## 4. Know what gets measured

Administrators register hosts, publish or pause guides, manage branding and issue, rotate or disable keys. Trainers edit drafts, review session figures and resolve requests. Learners see their own attempts and tickets plus enabled guides. Unpublished edits stay separate. Publishing or pausing invalidates existing codes and server-side guide sessions. The SDK sees a revocation on the next server request. Already displayed guidance may remain visible until then.

Member sessions last up to eight hours. A pairing code is single-use, tied to an account and connector, and valid for five minutes. A new code of the same kind for the same account and connector replaces the old one. After pairing, the SDK uses a separate in-memory token for up to 30 minutes. It sends only connector and workflow identifiers, credentials for that guide, event types, step numbers, control and destination IDs, plus the mismatch details described above. The SDK does not read host field values, scrape page text or upload screenshots. The host page and its scripts are trusted with the guide. Use reviewed sites only.

**Overview** counts connected sessions including retries and staff trials. A completion means the connector reported the expected transitions. This is training telemetry, not independently verified proof of a business transaction or competence. At each step, the help bar counts sessions with a request divided by sessions that reached the step. A session contributes at most once per step to the hint and help counts.

The calculator estimates trainer time using completed learner sessions only. It subtracts assisted minutes from baseline minutes, multiplies by completions, then subtracts setup minutes once. A sample of ten completions at 20 minutes before and four minutes after, with 60 minutes of preparation and TZS 15,000 per hour, yields an estimated 100 minutes or TZS 25,000. These are editable assumptions, not measured results. Compare actual trainer time and unaided performance using the field pilot.

## Pilot limits

Workplace uses a single Node process and private persistent JSON storage under `MUONGOZO_DATA_DIR/enterprise` or `data/enterprise`. Keep it off public production infrastructure. Use controlled test identities, restrict access, set a deletion date and protect backups. There is no automatic retention job, enterprise SSO, password recovery, native app SDK, distributed database, automatic import of Studio recordings, or remote control. Before institutional deployment, agree with the system owner on identity, revocation, content review, rate limiting, audit records, retention, tenant isolation and real-device testing. Do not use real taxpayer, employee or banking data in this pilot.
