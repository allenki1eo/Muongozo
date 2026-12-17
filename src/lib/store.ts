import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { Organization, KnowledgeDocument, AnalyticsEvent } from './types';

const DATA_DIR = process.env.MUONGOZO_DATA_DIR || path.join(process.cwd(), 'data');

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function readJSON<T>(filePath: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(filePath: string, data: unknown) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ── Organizations ──────────────────────────────────────────────────────────────

export function getOrg(id: string): Organization | null {
  return readJSON<Organization | null>(
    path.join(DATA_DIR, 'orgs', `${id}.json`),
    null
  );
}

export function saveOrg(org: Organization) {
  writeJSON(path.join(DATA_DIR, 'orgs', `${org.id}.json`), org);
}

export function listOrgs(): Organization[] {
  const dir = path.join(DATA_DIR, 'orgs');
  ensureDir(dir);
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) =>
      readJSON<Organization>(path.join(dir, f), null as unknown as Organization)
    )
    .filter(Boolean);
}

/** Creates the demo org + seeds sample knowledge on first run. */
export function ensureDefaultOrg(): Organization {
  const id = process.env.DEFAULT_ORG_ID || 'demo-org';
  const existing = getOrg(id);
  if (existing) return existing;

  const org: Organization = {
    id,
    name: 'Hanki',
    apiKey: uuidv4(),
    assistantName: 'Muongozo',
    assistantPersonality:
      'friendly, concise, and solution-focused. Always guide users to their goal in the fewest steps possible.',
    primaryColor: '#6366f1',
    widgetPosition: 'bottom-right',
    welcomeMessage:
      "Private AI preview. Use fictional examples only. Your messages and relevant documents go to the AI provider.",
    smartTriggers: {
      inactivity: true,
      inactivityDelay: 40,
      rageClick: true,
      errorDetection: true,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveOrg(org);
  seedDemoKnowledge(id);
  return org;
}

function seedDemoKnowledge(orgId: string) {
  const { processDocumentContent } = require('./knowledge') as typeof import('./knowledge');

  const docs = [
    {
      title: 'How to practise a task',
      content: 'Open the Academy home page. Choose a lesson, then use Guide me to follow each highlighted control. Choose Try solo for a new example without highlights. Ask for a hint if you get stuck.',
      source: 'internal',
      type: 'text' as const,
    },
    {
      title: 'Je, nahitaji akaunti?',
      content: 'Huhitaji akaunti kwa masomo ya mazoezi. Maendeleo yanabaki kwenye kifaa chako. Usitumie taarifa binafsi, PIN au nywila.',
      source: 'internal',
      type: 'faq' as const,
    },
  ];

  for (const d of docs) {
    const doc = processDocumentContent(orgId, d.title, d.content, d.source, d.type);
    saveKnowledgeDoc(doc);
  }
}

// ── Knowledge ──────────────────────────────────────────────────────────────────

export function getKnowledgeDocs(orgId: string): KnowledgeDocument[] {
  const dir = path.join(DATA_DIR, 'knowledge', orgId);
  ensureDir(dir);
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) =>
      readJSON<KnowledgeDocument>(
        path.join(dir, f),
        null as unknown as KnowledgeDocument
      )
    )
    .filter(Boolean);
}

export function saveKnowledgeDoc(doc: KnowledgeDocument) {
  writeJSON(
    path.join(DATA_DIR, 'knowledge', doc.orgId, `${doc.id}.json`),
    doc
  );
}

export function deleteKnowledgeDoc(orgId: string, docId: string) {
  const p = path.join(DATA_DIR, 'knowledge', orgId, `${docId}.json`);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

// ── Analytics ──────────────────────────────────────────────────────────────────

export function logEvent(event: AnalyticsEvent) {
  const dir = path.join(DATA_DIR, 'analytics', event.orgId);
  ensureDir(dir);
  const date = new Date().toISOString().split('T')[0];
  fs.appendFileSync(
    path.join(dir, `${date}.jsonl`),
    JSON.stringify(event) + '\n'
  );
}

export function getAnalytics(orgId: string, days = 7): AnalyticsEvent[] {
  const dir = path.join(DATA_DIR, 'analytics', orgId);
  ensureDir(dir);
  const events: AnalyticsEvent[] = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(Date.now() - i * 86_400_000)
      .toISOString()
      .split('T')[0];
    const fp = path.join(dir, `${date}.jsonl`);
    if (!fs.existsSync(fp)) continue;
    const lines = fs
      .readFileSync(fp, 'utf-8')
      .trim()
      .split('\n')
      .filter(Boolean);
    events.push(...lines.map((l) => JSON.parse(l) as AnalyticsEvent));
  }
  return events;
}
