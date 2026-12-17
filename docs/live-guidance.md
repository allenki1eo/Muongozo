# Phase 2 · Live guidance

Open **Niongoze kwenye mfumo** from the Academy, or open /live directly. The downloadable version is build/Muongozo-Live.html after running `npm run offline`. It can be opened in a browser without a network connection. No browser extension, host permissions, screen capture, microphone or AI account is involved.

The Hanki Desk host and the Muongozo guide are separate components. Hanki Desk is a fictional office workspace. Its controls work when the guide is closed, and its draft and bookmark stay in the current tab where session storage is available. The guide follows changes in the workspace. No connection to any outside institution has been made.

## Two-minute walkthrough

1. Select **Tafuta risiti ya Novemba**. Follow the marker into **Documents**. Deliberately pick October. The guide explains the month mismatch and points at November.
2. Choose November. Reload the same tab before viewing the receipt. When storage is available, both the workspace and the guide resume.
3. Open **Private area** before opening the receipt. The highlight disappears. Returning to the workspace does not restart the guide. Select **Endelea**, then **View receipt**.
4. Choose another task. Try the Excel bookmark or December stock count. The guide points to the matching section from the current page. **Sitisha** or Escape pauses it. Close with × to stop.
5. Select **Sikiliza** for local read-aloud if a compatible voice is installed. If no local voice is available, written guidance remains usable.

## Integration boundary

The page mounts one reviewed host and one guide. The current integration supports Hanki Desk only. The adapter is a first-party component, not a crawler, a site detector based on partial URLs, or a remote control service.

| Signal | Meaning |
| --- | --- |
| data-mz-portal | Approved host and contract version, currently hanki-desk@1 |
| data-mz-screen | Known view or explicit result state. The host changes this only when it has applied an action. |
| data-mz-id | Unique stable ID on a visible, enabled, non-submit button |
| data-mz-private | Host opt-out for an entire sensitive section. Its presence stops guidance. |
| data-mz-focus | Temporary presentation marker owned by the guide |

The adapter checks only the supplied root. It reads these markers, element availability and geometry. It never reads input values or extracts page text. A local, reviewed mapping supplies the next target and bilingual instructions. The observer follows DOM changes, scroll and resizing. The pointer cannot accept clicks. A click by itself cannot complete a step.

Missing, duplicate, disabled, hidden or unsupported controls cause a pause. The guide also pauses for a private screen, marked private region, password field, one-time-code field or card autocomplete field in the host. This is a backstop. Sensitive routes, authentication, transfers and final submissions must be explicitly excluded by the host. The adapter does not look into frames, other tabs or shadow roots. Page markers are not an authentication boundary.

Session storage holds an active task ID, language setting and pause flag in muongozo.live.hanki.v1. Hanki Desk separately holds its view name and two example flags in hanki.desk.demo.v1. Closing the guide clears its session record. Closing the tab ends normal session storage. Browser session restoration and local-file storage vary. If storage is unavailable the guide operates in memory.

## Before a partner pilot

Obtain a reviewed staging environment and owner-approved labels and outcomes. Bind the integration to that deployment and its permitted roles. Assign new versioned IDs. Pair each step with a verified postcondition. For server-backed actions wait for a successful server response, as the private knowledge form does. Never infer success from button presses, or expose account numbers, URL parameters, personal fields or page text. Add fixtures for wrong routes, permissions, failed saves, stale labels, mobile reflow, accessibility and hidden controls.

Run the [pilot protocol](pilot.md) on real devices. The current test suite covers desktop and mobile-size Chromium, a synthetic local voice, and offline operation. It does not establish real device support, official portal accuracy, or user learning outcomes.
