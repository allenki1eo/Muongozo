import { factFor } from './facts';
import { type Copy, type Task } from '../live/workflows';

// Local nearest-example classifier. The only outputs are reviewed intent IDs.
// Token overlap favours complete phrases. Character trigrams tolerate spelling
// variants without treating an arbitrary substring as a command.
const samples = {
  receipt: [
    'risiti',
    'risit',
    'receipt',
    'receipts',
    'reciept',
    'risiti yangu',
    'resiti',
    'nyaraka',
    'documents',
    'risiti ya mafuta',
    'fuel receipt',
    'office records',
    'risiti ya novemba',
    'november receipt',
    'proof of payment',
    'stakabadhi',
    'risiti za ofisi',
    'malipo ya mafuta',
  ],
  report: [
    'ripoti',
    'rasimu',
    'report',
    'reports',
    'drafts',
    'draft',
    'hesabu ya masanduku',
    'stock count',
    'taarifa ya kazi',
    'kazi yangu',
    'my work',
    'warehouse',
    'masanduku',
    'hesabu ya bidhaa',
    'stocktake',
    'save a draft',
    'hifadhi rasimu',
    'majukumu',
    'report progress',
  ],
  training: [
    'excel',
    'masomo',
    'training',
    'darasa',
    'darasa la excel',
    'class',
    'learning centre',
    'somo',
    'kozi',
    'bookmark',
    'mafunzo',
    'course',
    'courses',
    'classes',
    'lessons',
    'lesson',
    'bookmarks',
    'spreadsheet',
    'excel basics',
    'jifunze excel',
  ],
};
const phrases = {
  human: [
    'mkufunzi',
    'ongea na mtu',
    'nahitaji mtu',
    'msaada wa mtu',
    'mwalimu',
    'mtu wa kunisaidia',
    'binadamu',
    'human',
    'agent',
    'trainer',
    'support',
    'talk to someone',
    'contact staff',
    'real person',
    'help desk',
  ],
  why: [
    'kwa nini',
    'kwanini',
    'sababu',
    'maana',
    'ina maana gani',
    'inamaanisha nini',
    'why',
    'what does that mean',
    'explain',
    'what is this for',
    'what happens',
    'nielezee',
    'fafanua',
  ],
  stuck: [
    'nimekwama',
    'sioni',
    'sikioni',
    'siioni',
    'kiko wapi',
    'ipo wapi',
    'sijapata',
    'sielewi',
    'sijaelewa',
    'sijui pa kubonyeza',
    'hapa wapi',
    'nisaidie',
    'nimepotea',
    'nimekosea',
    'mwezi mbaya',
    'show me where to go',
    'nimebonyeza vibaya',
    'nionyeshe',
    'show me',
    'nimefungua oktoba',
    'nimechanganyikiwa',
    'sijui nianzie wapi',
    'haifanyi kazi',
    'haionekani',
    'onyesha tena',
    'stuck',
    'lost',
    'confused',
    'help',
    'where is it',
    'which button',
    'can t see',
    'cannot find',
    'can t find',
    'don t understand',
    'simpler',
    'show me again',
    'not working',
    'wrong page',
  ],
  next: [
    'hatua inayofuata',
    'hatua gani sasa',
    'halafu',
    'na sasa',
    'nifanye nini',
    'nifanyeje',
    'baada ya hapo',
    'nibofye nini',
    'nibonyeze nini',
    'next',
    'what now',
    'what do i do',
    'continue',
    'repeat',
    'rudia',
    'then what',
    'nimefika',
    'nimemaliza',
    'am i done',
    'done',
  ],
  hello: [
    'habari',
    'mambo',
    'hujambo',
    'hello',
    'hi',
    'hey',
    'asante',
    'thanks',
    'thank you',
    'shikamoo',
  ],
};

type Intent =
  | 'fact'
  | 'yes'
  | 'no'
  | keyof typeof phrases
  | 'unsafe'
  | 'outside'
  | 'unknown'
  | 'conflict'
  | 'month'
  | 'scope';
export type Answer = { intent: Intent; options: Task[]; fact?: Copy };
function features(s: string) {
  const out = new Set<string>();
  for (const word of s.split(' ')) {
    if (!word) continue;
    out.add('=' + word);
    if (word.length < 4) continue;
    const str = '^' + word + '$';
    for (let i = 0; i < str.length - 2; i++) out.add(str.slice(i, i + 3));
  }
  return out;
}
function train<T extends string>(data: Record<T, string[]>) {
  const rows = (Object.keys(data) as T[]).flatMap((intent) =>
    data[intent].map((text) => ({ intent, text, vec: features(text) })),
  );
  return (input: string) => {
    const vec = features(input);
    const scores = new Map<T, number>();
    for (const { intent, text, vec: example } of rows) {
      let overlap = 0;
      for (const part of example) if (vec.has(part)) overlap++;
      const exact = (' ' + input + ' ').includes(' ' + text + ' ');
      const score = exact
        ? 1
        : overlap / Math.sqrt(example.size * (example.size * 0.8 + vec.size * 0.2));
      scores.set(intent, Math.max(score, scores.get(intent) ?? 0));
    }
    return Array.from(scores.entries())
      .filter(([, score]) => score >= 0.62)
      .sort((a, b) => b[1] - a[1]);
  };
}
const topics = train(samples);
const classify = train(phrases);
export function understand(input: string, current?: Task, lessonOnly = false): Answer {
  const text = input
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const reply = (intent: Intent, options: Task[] = []): Answer => ({ intent, options });
  if (
    /\b(password|passcode|otp|pin|cvv|cvc|nenosiri|nywila|siri|namba ya akaunti|one time code|account number|tin|nida)\b/.test(
      text,
    ) ||
    /@/.test(input) ||
    (text.match(/\d/g)?.length ?? 0) >= 5 ||
    /\b\d{4}\b/.test(text.replace(/\b2026\b/g, ''))
  )
    return reply('unsafe');
  if (
    /\b(bank|benki|tra|idras|pepmis|atm|transfer|tuma pesa|lipa|kulipa|pay|send money|submit|payment approval|approve|delete|futa|wasilisha|mpesa|m pesa|nikopeshe)\b/.test(
      text,
    )
  )
    return reply('outside');
  if (/^(ndio|ndiyo|sawa|yes|ok|okay|please do)$/.test(text)) return reply('yes');
  if (/^(hapana|no|no thanks|acha)$/.test(text)) return reply('no');
  if (/\b(salary|payslip|mshahara|tax|kodi|payroll|crdb|nmb|passwords|vocha)\b/.test(text))
    return reply('outside');
  const intent = classify(text).find(([, score]) => score >= 0.79)?.[0];
  if (intent === 'human' && phrases.human.some((p) => (' ' + text + ' ').includes(' ' + p + ' ')))
    return reply('human');
  if (lessonOnly) return reply(intent && intent !== 'human' ? intent : 'unknown');
  const matches = topics(text).map(([id]) => id);
  if (!matches.length && /^(november|novemba)( 2026)?$/.test(text)) matches.push('receipt');
  if (matches.length > 1) return reply('conflict', matches);
  const topic = matches[0];
  if (
    /\b(safety|usalama|word|powerpoint)\b/.test(text) &&
    !(current === 'training' && intent === 'stuck')
  )
    return reply('outside');
  if (current && (!topic || topic === current)) {
    const fact = factFor(current, text);
    if (fact) return { intent: 'fact', fact, options: [] };
  }
  if (
    (topic === 'receipt' || (!topic && current === 'receipt')) &&
    /\b(january|januari|february|februari|march|machi|april|aprili|mei|june|juni|july|julai|august|agosti|september|septemba|october|oktoba|december|desemba)\b/.test(
      text,
    ) &&
    !/\b(november|novemba)\b/.test(text) &&
    !(current === 'receipt' && (intent === 'stuck' || intent === 'why'))
  )
    return reply('month', ['receipt']);
  if (topic && topic !== current) return reply('scope', [topic]);
  if (intent && intent !== 'human') return reply(intent);
  if (topic) return reply('next');
  return reply('unknown');
}
