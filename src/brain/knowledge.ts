export type Language = 'sw' | 'en';
export type Provider = 'local' | 'anthropic' | 'compatible';
export type Source = {
  id: string;
  title: string;
  content: string;
  medium: string;
  language: Language;
  revision: number;
  approved: boolean;
  author: string;
  reviewer?: string;
  reviewed?: number;
  guide?: string;
  version?: number;
};
export type Citation = {
  medium: string;
  source: string;
  revision: number;
  title: string;
  page: number;
  section: number;
  quote: string;
  language: Language;
  guide?: string;
  version?: number;
};
export type Answer = {
  kind: 'match' | 'missing' | 'private';
  citations: Citation[];
  generated?: string;
  fallback?: boolean;
};
export type Question = {
  query: string;
  lang: Language;
  ai: boolean;
  previous?: Pick<Citation, 'source' | 'revision' | 'page' | 'section'>;
};

export const media = ['FAQ', 'Manual', 'PDF', 'DOCX', 'Text', 'Transcript'];
export const providerNames = {
  local: 'Approved excerpts only',
  anthropic: 'Anthropic',
  compatible: 'Configured chat model',
};
export function privateText(s: string) {
  return /@|https?:|\b(?:pin|otp|cvv|password|nywila|nenosiri|tin|passcode|token)\b|neno la siri|(?:\d[ -]*){7}/i.test(
    s,
  );
}
const group = [
  'tarehe date deadline lini',
  'mzigo mizigo delivery deliveries shipment shipments',
  'stoo bidhaa stock inventory warehouse',
  'ripoti taarifa report reports',
  'kupokea received zilizopokelewa uliopokelewa mapokezi kupokelewa zimepokelewa',
  'mwezi monthly month',
  'mafuta fuel',
  'novemba november',
  'oktoba october',
  'rasimu draft drafts',
  'risiti stakabadhi receipt receipts',
  'shilingi kiasi amount cost price total jumla',
  'rekodi kumbukumbu record records',
  'idadi count quantity',
  'katoni carton cartons boxes',
  'kutuma tuma submit send',
  'malipo payment payments kulipa',
  'idhini approve approval kuidhinisha',
  'siku days day',
  'maombi ombi request application omba ninaombaje naombaje',
  'likizo leave',
  'salio balance',
  'akaunti account',
  'kupakua download pakua',
].map((s) => s.split(' '));
const dictionary = new Map(group.flatMap((g) => g.map((w) => [w, g[0]] as const)));
const stop = new Set(
  (
    'the and for who what when where how find show this that can could should with are was were has have will does would did there from get need know please help about tell me my you your which want see open why much many check may into a an in to do is of or it as on at by ' +
    'na wa cha za ya la kwa hadi kuhusu hii yangu wangu wapi nina ninawezaje nitafanyaje nahitaji ninahitaji nisaidie nifanye ili katika tayari kujua kwanza pili nitapata naweza namna jinsi nini ipi iwe kama kitu angalia ambayo kupata nitafute tafadhali nataka naomba natafuta kuona kuangalia ni ngapi gani vipi kuna ziko yangu yake hapa hapo kwenye hatua andaa kuandaa nione nitafanyaje'
  ).split(' '),
);
function terms(s: string) {
  return new Set(
    (
      s
        .toLowerCase()
        .normalize('NFKC')
        .match(/[\p{L}\d]+/gu) ?? []
    )
      .filter((w) => w.length >= 2 && !stop.has(w))
      .map((w) => dictionary.get(w) ?? w),
  );
}
export function passages(content: string) {
  return content.split('\f').flatMap((page, p) => {
    const blocks = page
      .trim()
      .split(/\n\s*\n+/)
      .flatMap((par) => {
        let text = par.replace(/\s+/g, ' ').trim();
        const parts: string[] = [];
        while (text.length > 850) {
          const cut = Math.max(text.lastIndexOf('. ', 849) + 1, text.lastIndexOf(' ', 850)) || 850;
          parts.push(text.slice(0, cut));
          text = text.slice(cut).trim();
        }
        if (text) parts.push(text);
        return parts;
      });
    return blocks.map((quote, i) => ({ page: p + 1, section: i + 1, quote }));
  });
}
export function search(sources: Source[], q: Question): Answer {
  if (privateText(q.query)) return { kind: 'private', citations: [] };
  const keys = terms(q.query);
  const previous = q.previous;
  const follow =
    !!previous &&
    /^(?:why|kwa nini|kwanini|what next|then what|halafu|next step|na baada ya hapo|what does that mean|eleza zaidi|explain more)[?!. ]*$/i.test(
      q.query.trim(),
    );
  const ranked: { score: number; c: Citation }[] = [];
  for (const s of sources) {
    if (!s.approved) continue;
    const title = terms(s.title);
    for (const part of passages(s.content)) {
      const body = terms(part.quote);
      const hits = [...keys].filter((k) => body.has(k));
      const context =
        previous?.source === s.id &&
        previous.revision === s.revision &&
        previous.page === part.page &&
        previous.section === part.section;
      if (follow ? !context : !hits.length || hits.length / keys.size < 0.6) continue;
      const score =
        hits.length * 10 +
        hits.filter((k) => title.has(k)).length +
        (q.lang === s.language ? 3 : 0) +
        (context ? 1 : 0);
      ranked.push({
        score,
        c: {
          ...part,
          source: s.id,
          revision: s.revision,
          title: s.title,
          medium: s.medium,
          language: s.language,
          guide: s.guide,
          version: s.version,
        },
      });
    }
  }
  ranked.sort((a, b) => b.score - a.score);
  const citations = ranked
    .filter((x) => x.score === ranked[0].score)
    .slice(0, 3)
    .map((r) => r.c);
  return { kind: citations.length ? 'match' : 'missing', citations };
}
export function verifiedText(raw: string, quote: string) {
  const { answer, evidence } = JSON.parse(raw);
  if (
    typeof answer !== 'string' ||
    !answer.trim() ||
    answer.length > 520 ||
    privateText(answer) ||
    /[<>\x00-\x1f]/.test(answer) ||
    typeof evidence !== 'string' ||
    !quote.includes(evidence.trim()) ||
    evidence.trim().length < Math.min(15, quote.length)
  )
    throw Error('Unverified');
  const numbers = (s: string) => s.match(/\d+(?:[.,]\d+)*/g) ?? [];
  const allowed = new Set(numbers(quote));
  if (numbers(answer).some((n) => !allowed.has(n))) throw Error('Unverified number');
  return answer.trim();
}
