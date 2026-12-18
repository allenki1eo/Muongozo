import { useState } from 'react';
import { BookOpen, Plus, FileText } from 'lucide-react';
import type { Workspace } from '../enterprise/model';
import { extract } from './importer';
import { media, passages, providerNames, type Source } from './knowledge';
export type Send = (data: Record<string, unknown>) => Promise<boolean>;
const empty = { medium: 'FAQ', title: '', content: '', guide: '', language: 'sw' };

export function Library({ state, send, offline }: { state: Workspace; send: Send; offline: boolean }) {
  const [editing, setEditing] = useState(false);
  const [input, set] = useState(empty);
  const [busy, lock] = useState(false);
  const [error, warn] = useState('');
  const [review, setReview] = useState('');
  const [confirmed, confirm] = useState(false);
  const admin = state.user.role === 'admin';
  const docs = state.sources ?? [];
  const apps = state.apps.filter((a) => a.enabled && a.live);
  const provider = state.provider ?? 'local';
  async function load(file: File) {
    warn('');
    lock(true);
    try {
      const extracted = await extract(file, offline);
      set((prev) => ({ ...prev, ...extracted }));
    } catch (e) {
      warn(e instanceof Error ? e.message : 'Check the document.');
    } finally {
      lock(false);
    }
  }
  const run = async (s: Source, action: string) => {
    if (action === 'removeSource' && !window.confirm('Delete this unpublished source?')) return;
    if (await send({ action, id: s.id, revision: s.revision, reviewed: review === s.id })) {
      setReview('');
      confirm(false);
    }
  };
  return (
    <div className="bk-library">
      <div className="bk-head">
        <div>
          <h2>Training sources</h2>
          <p>Only approved text can appear in learner answers.</p>
        </div>
        <button className="bk-main" onClick={() => setEditing(!editing)} disabled={busy}>
          {editing ? (
            'Cancel'
          ) : (
            <>
              <Plus />
              Add source
            </>
          )}
        </button>
      </div>
      {editing && (
        <form
          className="bk-edit"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const app = apps.find((a) => a.id === input.guide);
            if (await send({ action: 'addSource', ...input, version: app?.version })) {
              set(empty);
              setEditing(false);
              warn('');
            }
          }}
        >
          <fieldset disabled={busy}>
            <label>
              Import a document
              <input
                type="file"
                accept={offline ? '.docx,.txt,.md,.srt,.vtt' : '.pdf,.docx,.txt,.md,.srt,.vtt'}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void load(f);
                  e.target.value = '';
                }}
              />
            </label>
            <small>
              {offline
                ? 'DOCX, TXT, Markdown and captions stay on this page. Use Workplace for PDF extraction.'
                : 'PDF files go to this Workplace server for text extraction. DOCX, TXT, Markdown and captions are read in the browser.'}{' '}
              Use approved training material only. Remove personal details before saving.
            </small>
            {busy && <p role="status">Extracting text…</p>}
            {error && <p role="alert">{error}</p>}
            <label>
              Source title
              <input
                required
                maxLength={100}
                value={input.title}
                onChange={(e) => set({ ...input, title: e.target.value })}
              />
            </label>
            <div className="bk-fields">
              <label>
                Source type
                <select value={input.medium} onChange={(e) => set({ ...input, medium: e.target.value })}>
                  {media.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
              <label>
                Source language
                <select
                  value={input.language}
                  onChange={(e) => set({ ...input, language: e.target.value })}
                >
                  <option value="sw">Kiswahili</option>
                  <option value="en">English</option>
                </select>
              </label>
            </div>
            <label>
              Related guide
              <select value={input.guide} onChange={(e) => set({ ...input, guide: e.target.value })}>
                <option value="">No guide</option>
                {apps.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.live!.name} · v{a.version}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Training text
              <textarea
                required
                minLength={15}
                maxLength={30000}
                rows={6}
                placeholder="Paste a question and its answer together. Separate topics with a blank line."
                value={input.content}
                onChange={(e) => set({ ...input, content: e.target.value })}
              />
            </label>
            <div className="bk-head">
              <small>{input.content.length} / 30,000 characters</small>
              <button className="bk-main" type="submit">
                Save for review
              </button>
            </div>
          </fieldset>
        </form>
      )}
      {!docs.length && !editing && (
        <p>Start with one common question and a verified answer in the same paragraph.</p>
      )}
      {[...docs].reverse().map((s) => (
        <details key={s.id + s.revision} className="bk-source">
          <summary>
            <FileText />
            <span>
              {s.title}
              <small>
                {s.medium} · {s.language.toUpperCase()} · {passages(s.content).length} passages
              </small>
            </span>
            <em className={s.approved ? 'ok' : ''}>{s.approved ? 'Approved' : 'Draft'}</em>
          </summary>
          {s.guide && (
            <p>
              <BookOpen />{' '}
              {apps.find((a) => a.id === s.guide && a.version === s.version)?.live?.name ??
                'Guide unavailable or updated'}{' '}
              · v{s.version}
            </p>
          )}
          <div className="bk-passages">
            {passages(s.content).map((p) => (
              <p key={p.page + '-' + p.section}>
                <small>
                  {s.medium === 'PDF' ? 'Page ' + p.page + ' · ' : ''}§ {p.section}
                </small>
                {p.quote}
              </p>
            ))}
          </div>
          <small>
            Added by {state.members.find((m) => m.id === s.author)?.label ?? 'Staff'}
            {s.reviewed
              ? ' · Last reviewed by ' +
                (state.members.find((m) => m.id === s.reviewer)?.label ?? 'Admin') +
                ' on ' +
                new Date(s.reviewed).toLocaleDateString()
              : ''}
          </small>
          {admin &&
            (s.approved ? (
              <button onClick={() => run(s, 'withdrawSource')}>Withdraw source</button>
            ) : (
              <>
                <label className="bk-check">
                  <input
                    type="checkbox"
                    checked={review === s.id}
                    onChange={(e) => setReview(e.target.checked ? s.id : '')}
                  />
                  I checked the passages, language and guide. Everyone in this organization may see this
                  text.
                </label>
                <div className="bk-head">
                  <button
                    disabled={review !== s.id}
                    className="bk-main"
                    onClick={() => run(s, 'approveSource')}
                  >
                    Approve source
                  </button>
                  <button onClick={() => run(s, 'removeSource')}>Delete draft</button>
                </div>
              </>
            ))}
        </details>
      ))}
      {admin && !offline && (
        <details className="bk-settings">
          <summary>Answer provider · {providerNames[provider]}</summary>
          <p>
            Approved excerpts work without AI. Optional explanations send the learner’s question and one
            matching passage to the selected service with the learner’s permission. The server operator
            controls endpoints and credentials.
          </p>
          <label className="bk-check">
            <input type="checkbox" checked={confirmed} onChange={(e) => confirm(e.target.checked)} />
            This organization permits that processing.
          </label>
          <div className="bk-head">
            {state.providers?.map((p) => (
              <button
                key={p}
                disabled={provider === p || (p !== 'local' && !confirmed)}
                onClick={async () => {
                  await send({ action: 'brainProvider', provider: p, confirmed });
                  confirm(false);
                }}
              >
                {providerNames[p]}
              </button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
