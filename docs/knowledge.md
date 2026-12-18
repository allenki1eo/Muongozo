# Muongozo Knowledge · Phase 8

Use one common question and a read-only demonstration to test whether a learner can find the answer, check the evidence and finish the task. All examples below use fictional Hanki staff and records.

## Run the offline exercise

Open **Muongozo-Brain.html** in a full browser. To build it from the repository, install dependencies with `npm ci`, then run `npm run offline`. The file is in **build**. It works without an account, model key, Android Accessibility permission or internet connection.

1. Select **Ninawezaje kuona rekodi ya mzigo wa Moshi?** Read the passage and its source title. Select **Nionyeshe hatua → Anza mazoezi → Deliveries → View record**. Verify GRN-017.
2. Return to the answer and ask **Kwa nini kuna katoni 42?** Look for the counts of 24 and 18. Switch to English and try **Why are there 42 cartons?**
3. Ask **Ninaombaje likizo?** There is no approved leave policy. The help button demonstrates the next step without sending a ticket.
4. To teach a new answer, select **Sources → Add source**. Import a sample text file or paste the following fictional exercise into **Training text**. Give it a title, select Kiswahili and choose **Save for review**.

> Ninaombaje likizo? Katika ofisi hii ya mazoezi, omba likizo kupitia dawati la mafunzo. Tumia fomu ya mfano L-02.

5. Expand that source and verify its extracted passages. Select the review checkbox and **Approve source**. Return to **Ask**, repeat the leave question and verify the source. Withdraw it and ask again. An offline reload discards changes.

This exercise combines trainer and administrator actions in one page. It stores edits in memory. The hosted version checks accounts, separates organizations, stores sources and routes trainer requests.

## Run a Workplace pilot

1. Use Node 22 or 24 and the [Workplace setup](connectors.md#1-run-muongozo). Install Poppler's `pdftotext` executable on the server PATH for PDF support and for the PDF integration test. Choose a private persistent data directory. Use a single Next.js process and a private HTTPS host or local development server. Keep the original operator-only knowledge dashboard separate. Its documents are not imported into Workplace.
2. Create an organization, then trainer and learner accounts. Use separate browser profiles. Publish a read-only guide such as Hanki Warehouse if the source should open a walkthrough.
3. A trainer or administrator opens **Workplace → Knowledge → Sources → Add source**. Review the extracted content before saving. Keep one question and its answer in the same paragraph. Separate topics with a blank line. Select the actual source language. Create separate Kiswahili and English sources for dependable answers in both languages.
4. Optionally link one current published guide. Every passage in that source will reference it. An administrator checks accuracy, authorization and related guide, then approves the draft. Every learner in the organization can retrieve approved passages. Keep personal records, passwords, live banking data, payment instructions and restricted staff-only material out.
5. A learner asks in **Knowledge**. Compare the answer with the visible quote before acting. If there is one match and its guide version is still enabled, request a code. In the approved app paste the five-minute code. Publishing a different version removes the old guide link. Create a replacement source if the content still applies.
6. For a gap, choose **Request trainer help**. The account label is shared. Including the question requires a separate checkbox. One request may be open at a time for each learner. Staff reply in **Support**. Select **Refresh** to check for a reply. There is no external message. A trainer reply does not automatically become an approved answer.

### Input and evidence limits

| Content | Handling |
| --- | --- |
| FAQ or manual | Paste plain text or import TXT or Markdown. Formatting is not rendered. |
| Word | DOCX body paragraphs are extracted in the browser. Verify tables and lists. No macros, images, headers or footnotes are needed. Convert older DOC files first. |
| PDF | Workplace sends the file to the same authenticated server for extraction. Poppler reads the input stream. The app persists the saved text only. Scans need prior OCR. Check page breaks after editing. |
| Training video | Import plain transcripts, VTT or SRT captions. Check names, quantities and punctuation. This pilot does not transcribe raw video or record calls. |

Limit each import to 5 MB. Each organization has up to 30 sources of 15–30,000 characters each. The existing 50 KB JSON request cap also applies. Use shorter extracts for heavily formatted text. For a correction, withdraw the old source, then replace the draft. Withdrawal affects subsequent searches. It cannot recall previously displayed answers or delete shared support messages. Clear the conversation and sign out on shared devices.

Search uses word overlap and a small bilingual synonym list. It ranks approved passages and displays up to three tied results. The section number is the extracted passage index within the page. A passage is capped at 850 characters. A simple follow-up such as “Eleza zaidi” can reuse the current passage. Matching can miss synonyms or surface an irrelevant excerpt. The most recent four questions remain in the current view only. The app saves a question in the support queue only when explicitly shared. Review server logging separately.

### Optional AI explanations

The default returns approved text. The server operator may configure the following in a private environment file, then restart the server.

| Service | Settings |
| --- | --- |
| Anthropic | `ANTHROPIC_API_KEY` and `MUONGOZO_BRAIN_MODEL` |
| Chat Completions compatible, including a privately hosted service | `MUONGOZO_CHAT_URL` for the complete endpoint, `MUONGOZO_CHAT_MODEL` and optional `MUONGOZO_CHAT_KEY`. Use HTTPS or loopback HTTP. |

An administrator selects a provider per organization under **Sources → Answer provider**. Credentials and endpoints are server-wide. Different organizations can choose different enabled providers. Before opting in, review access, cost and the provider's data handling. For each explanation a learner must opt in again. Only one matching passage, the question and a fixed instruction are sent. The model cannot select a workflow or publish content. Basic checks reject unsupported numbers, unrelated evidence strings and links. The source remains visible. These checks cannot prove that every generated statement follows from the source.

The request rechecks access, provider and evidence after generation. If the service fails or returns malformed output, the excerpt remains available. This pilot uses private JSON storage and limited sensitive-text detection. Before institutional deployment add audited access controls, upload isolation, quotas and retention policies. Verify the provider with approved sample data, then test on actual phones. Do not rely on this exercise for official tax, banking or personnel advice.

## Pilot acceptance

Use the same fictional task with and without assistance. Count completions without trainer intervention, wrong-answer incidents and total trainer minutes including source preparation. Separately verify that a learner cannot read a draft, a second organization cannot find it, an unknown question can reach a trainer, and a withdrawn source stops appearing. Stop the pilot if any learner sees another organization's material.
