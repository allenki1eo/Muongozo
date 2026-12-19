'use client';

import { Guide, nextTarget } from './Guide';
import { useEffect, useState } from 'react';
import { Plus, X, Trash2, BookOpen, FileText, HelpCircle, Loader2, Sparkles } from 'lucide-react';

interface DocSummary {
  id: string;
  title: string;
  source: string;
  type: string;
  chunkCount: number;
  createdAt: string;
}

const typeIcons: Record<string, React.ReactNode> = {
  text: <FileText className="w-4 h-4" />,
  url: <BookOpen className="w-4 h-4" />,
  faq: <HelpCircle className="w-4 h-4" />,
};

const typeLabels: Record<string, string> = {
  text: 'text',
  url: 'url',
  faq: 'faq',
};

export default function KnowledgePage() {
  const [docs, setDocs] = useState<DocSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', type: 'text' as 'text' | 'faq' });

  const [guiding, setGuiding] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const target = nextTarget({
    saved, saving, open: showForm,
    titled: !!form.title.trim(), filled: !!form.content.trim(),
  });

  function cue(id: string) {
    return guiding && target === id ? { 'data-coach': id, 'aria-describedby': 'guide-copy' } : {};
  }

  async function loadDocs() {
    try {
      const res = await fetch('/api/knowledge');
      if (!res.ok) throw new Error();
      setDocs(await res.json());
    } catch {
      setError('Could not refresh the list. Reload to check your documents.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDocs(); }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (saving || !form.title.trim() || !form.content.trim()) return;
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!response.ok || !(await response.json()).id) throw new Error();
      setSaved(true);
      setForm({ title: '', content: '', type: 'text' });
      setShowForm(false);
      await loadDocs();
    } catch {
      setError('Save unconfirmed. Check the list before retrying. Your text is still here.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this document?')) return;
    try {
      const response = await fetch('/api/knowledge?id=' + encodeURIComponent(id), { method: 'DELETE' });
      if (!response.ok) throw new Error();
      setDocs(prev => prev.filter(d => d.id !== id));
      setSaved(false);
      setError('');
    } catch {
      setError('Could not confirm deletion. Reload to check your documents.');
    }
  }

  return (
    <div className="dash-page">
      {guiding ? <Guide target={target} stop={() => setGuiding(false)} /> :
        <button className="btn pill-lake-soft btn-md mb-5"
          onClick={() => { setSaved(false); setGuiding(true); }}>
          <Sparkles className="w-3.5 h-3.5" />
          Niongoze · Guide me
        </button>}
      {error && <p role="alert" className="dash-alert mb-5">{error}</p>}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="min-w-0">
          <span className="dash-eyebrow">Operator · Knowledge</span>
          <h1 className="dash-title">Knowledge Base</h1>
          <p className="dash-sub">
            Add your docs, FAQs, and guides. The AI uses these to answer user questions accurately.
          </p>
        </div>
        <button
          {...cue('open')}
          disabled={saving}
          onClick={() => { setSaved(false); setShowForm(!showForm); }}
          className={`btn btn-md ${showForm ? 'pill-silver' : 'pill-sun'}`}
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Close form' : 'Add Document'}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <form
          onSubmit={handleAdd}
          className="dash-card mb-6 overflow-hidden"
        >
          <div className="dash-card-head">
            <h2 className="dash-card-title">
              <FileText className="w-4 h-4" strokeWidth={1.8} />
              New Document
            </h2>
            <span className="dash-card-meta">Stored on the server</span>
          </div>
          <div className="p-5 md:p-6">
          <div className="grid grid-cols-1 gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="dash-label">Title</label>
                <input
                  {...cue('title')} aria-label="Title" disabled={saving}
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. How to reset your password"
                  className="dash-input"
                />
              </div>
              <div>
                <label className="dash-label">Type</label>
                <select aria-label="Type" disabled={saving}
                  value={form.type}
                  onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as 'text' | 'faq' }))}
                  className="dash-input"
                >
                  <option value="text">Documentation</option>
                  <option value="faq">FAQ</option>
                </select>
              </div>
            </div>
            <div>
              <label className="dash-label">Content</label>
              <textarea
                {...cue('content')} aria-label="Content" disabled={saving}
                required
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                placeholder="Paste your documentation content here..."
                rows={8}
                className="dash-input font-mono text-[13px] resize-y"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 mt-5">
            <button
              {...cue('save')}
              type="submit"
              disabled={saving || !form.title.trim() || !form.content.trim()}
              className="btn pill-sun btn-md"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {saving ? 'Saving…' : 'Save Document'}
            </button>
            <button
              type="button"
              disabled={saving} onClick={() => setShowForm(false)}
              className="btn pill-silver btn-md"
            >
              Cancel
            </button>
          </div>
          </div>
        </form>
      )}

      {/* Doc list */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#565068] text-sm">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Loading…
        </div>
      ) : docs.length === 0 ? (
        <div className="dash-card dash-empty py-16">
          <span className="dash-empty-icon">
            <BookOpen className="w-[18px] h-[18px]" strokeWidth={1.8} />
          </span>
          <p className="font-semibold text-[#090d1c]">No documents yet</p>
          <p className="text-sm">Add your first document to power the AI guide.</p>
        </div>
      ) : (
        <div className="dash-card overflow-hidden">
          <div className="dash-card-head">
            <h2 className="dash-card-title">
              <BookOpen className="w-4 h-4" strokeWidth={1.8} />
              Documents
            </h2>
            <span className="dash-card-meta">{docs.length} doc{docs.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="divide-y divide-[rgba(15,23,42,0.07)]">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="px-4 md:px-5 py-3.5 flex items-center gap-3 md:gap-4"
            >
              <div className="dash-icon-tile">
                {typeIcons[doc.type] || <FileText className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-[#090d1c] truncate">{doc.title}</div>
                <div className="font-mono text-[11px] tabular-nums text-[#7a7690] mt-0.5">
                  {doc.chunkCount} chunk{doc.chunkCount !== 1 ? 's' : ''} ·{' '}
                  {new Date(doc.createdAt).toLocaleDateString()}
                </div>
              </div>
              <span className={`dash-chip hidden sm:inline-flex ${doc.type === 'faq' ? 'dash-chip-faq' : ''}`}>
                {typeLabels[doc.type] || doc.type}
              </span>
              <button
                onClick={() => handleDelete(doc.id)}
                className="dash-icon-btn"
                title="Delete"
                aria-label={`Delete ${doc.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          </div>
        </div>
      )}
    </div>
  );
}
