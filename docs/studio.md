# Muongozo Studio · trainer guide

## Record your first lesson

Use the fictional Hanki Desk with sample data. Start in Kiswahili or select **English**. Keep the portal labels exactly as the learner sees them.

1. Select **Unda somo** (Create lesson), then **Anza kurekodi** (Start recording). The recorder is confined to the example workspace.
2. Open **Documents**, select **November 2026**, then **View receipt**. Check for three steps. Each step requires both a recognised control and its expected destination. A private area, unknown control or failed transition stops recording. Choose **Endelea** to resume or **Tengua** to undo the last confirmed step while stopped.
3. Select **Hariri somo** (Edit lesson). Check the title and every instruction and reason in both languages. For example, “Hakikisha umechagua Novemba 2026. Risiti za kila mwezi zimewekwa tofauti.” Use **Hifadhi rasimu** to save unfinished work. The editor does not autosave.
4. Select **Jaribu somo** (Preview lesson). Follow the pointer as a learner. Switch languages, expand **Kwa nini?** and try a wrong menu. A private screen pauses the guide until you return and resume. Finish the lesson to enable review.
5. Select **Kagua na uidhinishe**. Compare both languages side by side. Remove real names, credentials, identifiers and private details. Confirm your review and choose **Chapisha**. Editing a draft does not change a published lesson.

Try another route with **My work → Update → Use sample → Save draft** or **Training → Excel basics → Bookmark**. A lesson may end at an intermediate screen. Recording never captures screenshots, keystrokes or form values. Trainer-authored text becomes part of the lesson, so review it before sharing.

## Choose how learners receive it

| | Standalone HTML | Hosted pilot |
| --- | --- | --- |
| Open Studio | Run `npm run offline` and open `build/Muongozo-Studio.html` | Enable [operator access](../README.md#private-operator-preview) and open `/dashboard/studio` |
| Save | This browser's local storage, or memory only if storage is blocked | One persistent server volume under `MUONGOZO_DATA_DIR/studio/lessons.json`. Defaults to `data/studio/lessons.json` |
| Distribute | Use **Pakua somo**. Give learners the exported HTML file. Test it in a full browser with JavaScript enabled. | Use **Nakili kiungo**. Anyone who obtains the unlisted `/learn/<id>` URL can read the active release without signing in. |
| Change version | Export and redistribute a fresh copy. Existing copies cannot be revoked. | The same URL serves the new version on the next load. Previously opened or saved content may remain available. |

**Matoleo** lists published versions. Restoring one changes the active lesson and preserves your current draft. Withdrawing removes the active lesson from future requests and disables new downloads. It keeps the draft and release history. A new publication increments the highest version even after a rollback.

Keep the trainer's browser profile private. Clearing site data, moving the HTML file or changing browsers can make drafts inaccessible. The standalone and hosted libraries do not sync. The hosted pilot uses one operator and one server process. Use a private HTTPS environment with persistent storage and backups. A stale save is rejected. Copy unsaved edits before reloading. Review is a trainer attestation, with no independent approver.

## Field check for Hanki

Ask a trainer to create a lesson without developer assistance. Record preparation time once, then count support minutes across the next ten learners. Include time spent correcting the lesson. Compare that total with training ten similar learners the usual way. Use the [pilot protocol](pilot.md) to check what they can still do independently a week later. Test the exact Android phone and browser that originally blocked the APK. No APK, Accessibility Service or change to restricted settings is required for this exercise.

Only `hanki-desk@1` is supported. For a new partner, agree on a reversible task in a staging site, define its approved controls and completion states, and test privacy stops and both languages with its owner. Follow the [host contract](live-guidance.md). No real PEPMIS, TRA IDRAS or bank system is connected.
