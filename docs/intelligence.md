# Muongozo Intelligence · pilot guide

## First session

Start at `/live` or run `npm run offline` and open `build/Muongozo-Live.html` in a full browser. The language switch determines the language of the answers. Try the following prompts in order within each row.

| Goal | Start | Follow up | What to check |
| --- | --- | --- | --- |
| Receipt | Nataka kuona risiti ya mafuta | Kwa nini Novemba? | The guide distinguishes the November fuel receipt from October stationery. |
| Report | Nisaidie na stock count | Kwa nini 42? | The answer separates the counted boxes from the target of 50. |
| Training | Bookmark my Excel class | Am I enrolled? | The answer distinguishes saving the class from enrolling. |
| Ambiguous request | I need a report and a receipt | Select one suggestion | The pointer waits for a choice. |
| Wrong month | Natafuta risiti ya Oktoba | Ndiyo | The tutor explains the November-only exercise and waits for confirmation. |
| Trainer support | Nimekwama | Sioni kitufe | After repeated difficulty, try **Nionyeshe** or **Msaada wa mkufunzi**. |

The attached pointer follows the current Hanki Desk screen. “Show me” rechecks that the expected control is available, scrolls to it and gives it keyboard focus. It never activates it. On the private screen questions and dictation disappear. Return to the workspace and resume a paused guide explicitly.

## What happens to a question

The browser normalises the text and checks for common sensitive terms and out-of-scope requests. A local nearest-example classifier compares words, phrases and three-character sequences against bilingual examples. It can misclassify a phrase. The output is limited to known tasks, a finite set of responses and reviewed explanations. Low-confidence queries have a fallback and a person can always choose a task manually. The tutor cannot generate instructions for an unknown site, run model-generated code or operate other apps.

Task examples and intent matching live in `src/tutor/language.ts`. Built-in exercise answers are in `facts.ts` and visual landmarks are in `hints.ts` under the same directory. Update both languages and add a test for ambiguous requests before changing the vocabulary. On Studio lessons, “Why?” uses the trainer's reason and “Next” uses the current instruction. Search does not expose other lessons, draft text or a directory of unlisted links. Re-export older standalone lessons to include the tutor.

This feature does not use the separate operator chat endpoint. It does not send questions to a provider, write them to browser storage or include them in a support note. Existing Live session storage still remembers the chosen task, language, pause state and the demonstration workspace. Sensitive-term detection is incomplete. Use sample data only and keep passwords, personal details and verification codes out of the question field.

## Voice and human assistance

**Sikiliza** reads reviewed guidance using a compatible local voice. The microphone is optional. The tutor checks for on-device recognition for sw-TZ or en-US when the learner taps the microphone. It requires a browser reporting an installed language pack and local processing support. It does not start cloud recognition or install language packs. Type when unavailable. Dictation fills the input for review. Submit it manually. The session stops on a privacy pause, step change, language switch, tab hiding or a 15-second timeout. Browser tests simulate speech APIs. Verify microphone access, pronunciation and fallback on real devices before a pilot.

**Msaada wa mkufunzi** prepares a short, visible note for the learner to show or download. It contains a fixed topic label or Studio version, the step and a generic request for support. There is no automatic message, help desk connection or ticket. A learner using a Studio lesson should also tell the trainer which exercise they opened.

## Field acceptance

Use the [pilot plan](pilot.md) and include the phone that rejected the earlier APK. Test once in airplane mode with the downloaded HTML and once on a computer. A file preview may block JavaScript. Use a full browser and leave Android protection settings unchanged. Observe whether a person can choose the correct exercise in their own words, recover from a wrong turn, and repeat the task later without guidance. Record time and intervention counts with consent. Avoid collecting the raw questions or recording the screen. Compare total trainer minutes, including lesson preparation and corrections, with the usual training approach.
