export type Lang = 'en' | 'sw';

export interface BiText {
  en: string;
  sw: string;
}

export const t = (lang: Lang, text: BiText) => text[lang];

export const navCopy = {
  byHanki: { en: 'by Hanki Technologies', sw: 'na Hanki Technologies' },
  howItWorks: { en: 'How it works', sw: 'Inavyofanya kazi' },
  modules: { en: 'Modules', sw: 'Moduli' },
  workplace: { en: 'For teams', sw: 'Kwa timu' },
  offline: { en: 'Offline', sw: 'Nje ya mtandao' },
  academy: { en: 'Academy', sw: 'Chuo' },
  liveCta: { en: 'Try Live Desk', sw: 'Jaribu Mfumo Hai' },
};

export const heroCopy = {
  eyebrow: {
    en: 'A Hanki Technologies product',
    sw: 'Bidhaa ya Hanki Technologies',
  },
  title: {
    en: 'Teach real software step by step, in Kiswahili and English.',
    sw: 'Fundisha mifumo halisi hatua kwa hatua, kwa Kiswahili na Kiingereza.',
  },
  lead: {
    en: 'Muongozo guides learners through live web portals, recovers from wrong clicks, answers workplace questions from approved documents, and exports offline HTML lessons — without requiring an account or AI key for public practice.',
    sw: 'Muongozo huwaongoza wanafunzi ndani ya mifumo halisi ya wavuti, husahihisha makosa papo hapo, hujibu maswali ya kazini kutoka nyaraka zilizoidhinishwa, na hutoa masomo ya HTML yanayofanya kazi bila mtandao.',
  },
  primaryCta: { en: 'Open Live Guidance', sw: 'Fungua Mwongozo Hai' },
  secondaryCta: { en: 'Practice in Academy', sw: 'Fanya Mazoezi Chuoni' },
  tertiaryCta: { en: 'Explore Copilot demo', sw: 'Jaribu Copilot' },
  facts: [
    { en: 'Kiswahili & English', sw: 'Kiswahili na Kiingereza' },
    { en: 'Zero account for public practice', sw: 'Bila akaunti kwa mazoezi ya umma' },
    { en: 'Privacy stops on protected fields', sw: 'Husimama kwenye taarifa nyeti' },
    { en: 'Single-file offline editions', sw: 'Matoleo ya faili moja bila mtandao' },
  ],
};

export const pedagogyCopy = {
  eyebrow: { en: 'How it works', sw: 'Inavyofanya kazi' },
  title: {
    en: 'Built around understanding each decision, not memorising clicks.',
    sw: 'Imejengwa kuelewa kila uamuzi, si kukariri mahali pa kubofya.',
  },
  steps: [
    {
      num: '01',
      title: { en: 'Practise guided first', sw: 'Anza kwa kuongozwa' },
      body: {
        en: 'Learners follow highlighted controls in a safe portal, open "Why?" explanations on any step, and listen via local device speech when available.',
        sw: 'Wanafunzi hufuata vitufe vilivyoangaziwa kwenye mfumo salama, kusoma maelezo ya "Kwa nini?", na kusikiliza sauti ya kifaa inapopatikana.',
      },
    },
    {
      num: '02',
      title: { en: 'Recover from wrong turns', sw: 'Sahihisha makosa kwa utulivu' },
      body: {
        en: 'Wrong selections never silently advance. Muongozo explains what was opened, keeps user input intact, and points back to the right control.',
        sw: 'Chaguo lisilo sahihi halisogezi hatua mbele. Muongozo hueleza kilichofunguliwa, hutunza ulichoandika, na kukurudisha kwenye kitufe sahihi.',
      },
    },
    {
      num: '03',
      title: { en: 'Prove mastery solo', sw: 'Thibitisha umahiri peke yako' },
      body: {
        en: 'Repeat the workflow with different data and no highlights. Mistakes and requested hints are tracked locally so real independence is clear.',
        sw: 'Rudia zoezi kwa taarifa tofauti bila alama za msaada. Makosa na vidokezo huhesabiwa ndani ya kifaa ili umahiri halisi uonekane.',
      },
    },
    {
      num: '04',
      title: { en: 'Carry into live apps', sw: 'Hamishia kwenye mifumo halisi' },
      body: {
        en: 'Connect approved web apps with owner-marked controls so the same bilingual coach and approved knowledge base support staff during real work.',
        sw: 'Unganisha mifumo ya wavuti iliyoidhinishwa ili mwongozo uleule na nyaraka rasmi viwasaidie wafanyakazi wakati wa kazi halisi.',
      },
    },
  ],
};

export interface ModuleItem {
  id: 'academy' | 'live' | 'copilot' | 'knowledge' | 'studio';
  label: BiText;
  route: string;
  routeLabel: string;
  headline: BiText;
  summary: BiText;
  bullets: BiText[];
  cta: BiText;
}

export const modulesCopy = {
  eyebrow: { en: 'Product modules', sw: 'Moduli za mfumo' },
  title: {
    en: 'One bilingual engine across practice, live portals, knowledge, and studio.',
    sw: 'Injini moja ya lugha mbili kwa mazoezi, mifumo hai, maarifa na studio.',
  },
  items: [
    {
      id: 'academy',
      label: { en: 'Academy', sw: 'Chuo (Academy)' },
      route: '/academy',
      routeLabel: '/academy',
      headline: {
        en: 'Guided-then-solo practice with zero sign-in.',
        sw: 'Mazoezi ya kuongozwa kisha kujitegemea bila kuingia.',
      },
      summary: {
        en: 'Public learners rehearse real workplace tasks — saving a progress draft or locating a payment receipt — with instant mistake explanations, hint counting, and local progress persistence.',
        sw: 'Wanafunzi hufanya mazoezi ya kazi halisi — kuhifadhi rasimu ya taarifa au kutafuta risiti ya malipo — wakiwa na maelezo ya makosa, hesabu ya vidokezo, na kuhifadhi hatua ndani ya kifaa.',
      },
      bullets: [
        { en: 'Two modes per task: Guided highlights, then Solo with fresh data', sw: 'Njia mbili kwa kila somo: Kuongozwa kisha Kujitegemea kwa taarifa mpya' },
        { en: 'Bilingual Kiswahili / English switch mid-lesson without losing state', sw: 'Badili Kiswahili / Kiingereza katikati ya somo bila kupoteza hatua' },
        { en: 'Graceful fallback when browser storage or speech synthesis is absent', sw: 'Hufanya kazi hata bila hifadhi ya kivinjari au injini ya sauti' },
      ],
      cta: { en: 'Open Academy', sw: 'Fungua Chuo' },
    },
    {
      id: 'live',
      label: { en: 'Live Guidance', sw: 'Mwongozo Hai' },
      route: '/live',
      routeLabel: '/live',
      headline: {
        en: 'Real-time cues on Hanki Desk with an offline bilingual tutor.',
        sw: 'Maelekezo ya papo hapo kwenye Hanki Desk na mwalimu wa ndani.',
      },
      summary: {
        en: 'A working demonstration portal where Muongozo observes active controls, moves a live pointer to the target, pauses automatically on protected screens, and answers step questions locally.',
        sw: 'Mfumo hai wa majaribio ambapo Muongozo hufuatilia vitufe, huelekeza kishale kwenye lengo, husimama kwenye kurasa nyeti, na kujibu maswali ya hatua bila ufunguo wa AI.',
      },
      bullets: [
        { en: 'Ask "Kwa nini Novemba?" or "Sioni kitufe" with local phrase matching', sw: 'Uliza "Kwa nini Novemba?" au "Sioni kitufe" kwa utambuzi wa ndani' },
        { en: 'Automatic recovery when a learner opens October instead of November', sw: 'Hukurejesha kiotomatiki unapofungua Oktoba badala ya Novemba' },
        { en: 'User keeps full control of typing, editing, and saving', sw: 'Mtumiaji hubaki na udhibiti kamili wa kuandika na kuhifadhi' },
      ],
      cta: { en: 'Launch Hanki Desk', sw: 'Fungua Hanki Desk' },
    },
    {
      id: 'copilot',
      label: { en: 'Copilot', sw: 'Copilot' },
      route: '/copilot.html',
      routeLabel: '/copilot.html',
      headline: {
        en: 'Ask what you want to do; jump straight into the matching guide.',
        sw: 'Eleza unachotaka kufanya; ingia moja kwa moja kwenye mwongozo sahihi.',
      },
      summary: {
        en: 'A floating bilingual panel that matches everyday requests like "Nataka kuandaa taarifa ya mwezi" to published guides, flags wrong turns with return pointers, and tracks learner progress by version.',
        sw: 'Paneli inayoelea inayolingana na maombi ya kawaida kama "Nataka kuandaa taarifa ya mwezi" na miongozo iliyochapishwa, huku ikifuatilia maendeleo kwa kila toleo.',
      },
      bullets: [
        { en: 'Understands task intent and step questions ("Kwa nini 42?")', sw: 'Huelewa lengo la kazi na maswali ya hatua ("Kwa nini 42?")' },
        { en: 'Optional device memory and explicit task switching', sw: 'Kumbukumbu ya hiari ya kifaa na kubadili kazi kwa uwazi' },
        { en: 'Embeddable SDK (muongozo.js) for approved paired web apps', sw: 'SDK nyepesi (muongozo.js) kwa mifumo ya wavuti iliyounganishwa' },
      ],
      cta: { en: 'Try Copilot Demo', sw: 'Jaribu Copilot' },
    },
    {
      id: 'knowledge',
      label: { en: 'Knowledge', sw: 'Maarifa' },
      route: '/workplace',
      routeLabel: '/workplace',
      headline: {
        en: 'Cited workplace answers from administrator-approved sources only.',
        sw: 'Majibu yenye vyanzo kutoka nyaraka zilizoidhinishwa na msimamizi pekee.',
      },
      summary: {
        en: 'Trainers import PDFs, FAQs, and captions into Workplace. Administrators review and approve passages so learners receive cited answers linked to interactive guides — and honest refusals when a topic is uncovered.',
        sw: 'Wakufunzi huingiza PDF na maswali ya mara kwa mara. Wasimamizi huidhinisha vifungu ili wanafunzi wapate majibu yenye ushahidi na viungo vya miongozo — na kukataa wazi mada isiyokuwepo.',
      },
      bullets: [
        { en: 'Strict source grounding: cites exact approved passage text', sw: 'Ushahidi kamili: hutaja maandishi halisi ya kifungu kilichoidhinishwa' },
        { en: 'Refuses unsupported requests instead of guessing', sw: 'Hukataa maswali yasiyo na chanzo badala ya kubahatisha' },
        { en: 'Escalates directly to trainer Support or pairs with a live guide', sw: 'Huunganisha moja kwa moja na Msaada wa mkufunzi au mwongozo hai' },
      ],
      cta: { en: 'Open Workplace', sw: 'Fungua Workplace' },
    },
    {
      id: 'studio',
      label: { en: 'Studio & Teach', sw: 'Studio na Fundisha' },
      route: '/workplace',
      routeLabel: '/workplace · /connector-example.html',
      headline: {
        en: 'Demonstrate a task once; publish reviewed bilingual guides.',
        sw: 'Onyesha kazi mara moja; chapisha miongozo iliyohakikiwa ya lugha mbili.',
      },
      summary: {
        en: 'With Teach Muongozo, trainers record up to 12 steps directly inside a marked web app (like Hanki Warehouse or Dispatch register), edit Swahili and English cues, rehearse visually, and ship versioned guides.',
        sw: 'Kupitia Teach Muongozo, wakufunzi hurekodi hadi hatua 12 ndani ya mfumo ulioalamishwa, kuhariri maelezo ya Kiswahili na Kiingereza, kufanya majaribio, na kuchapisha matoleo mapya.',
      },
      bullets: [
        { en: 'Starter connector templates: Hanki Warehouse, Stock lookup, Dispatch register', sw: 'Violezo tayari: Hanki Warehouse, Ukaguzi wa bidhaa, Daftari la safari' },
        { en: 'Review queue, version history, and changed-control alerts', sw: 'Foleni ya uhakiki, historia ya matoleo, na tahadhari za mabadiliko ya vitufe' },
        { en: 'Export standalone learner HTML files straight from Studio', sw: 'Toa faili za HTML za mwanafunzi moja kwa moja kutoka Studio' },
      ],
      cta: { en: 'Try Warehouse Connector', sw: 'Jaribu Kiunganishi cha Ghala' },
    },
  ] as ModuleItem[],
};

export const workplaceCopy = {
  eyebrow: { en: 'Workplace & architecture', sw: 'Workplace na usanifu' },
  title: {
    en: 'From a trainer’s demonstration to every desk — with review and privacy built in.',
    sw: 'Kutoka maonyesho ya mkufunzi hadi kila dawati — kwa uhakiki na faragha ndani yake.',
  },
  body: {
    en: 'Muongozo is engineered for real organizational boundaries. Connected sites stay in control of their own forms, administrators approve every published guide and knowledge passage, and teams can run completely without external AI providers.',
    sw: 'Muongozo umejengwa kwa mipaka halisi ya taasisi. Mifumo iliyounganishwa hubaki na udhibiti wa fomu zake, wasimamizi huidhinisha kila mwongozo na kifungu cha maarifa, na timu zinaweza kufanya kazi bila watoa huduma wa AI wa nje.',
  },
  primaryCta: { en: 'Open Workplace Console', sw: 'Fungua Workplace' },
  secondaryCta: { en: 'Warehouse Connector Demo', sw: 'Jaribu Ghala (Connector)' },
  tertiaryCta: { en: 'Operator Dashboard', sw: 'Dashibodi ya Msimamizi' },
  pillars: [
    {
      tag: { en: 'DATA BOUNDARY', sw: 'MPAKA WA TAARIFA' },
      title: { en: 'Owner-marked controls & privacy stops', sw: 'Vitufe vilivyoalamishwa na ulinzi wa faragha' },
      body: {
        en: 'Host portals expose only explicit control markers and completion flags. The coach pauses on protected screens and never overwrites user edits.',
        sw: 'Mifumo hutoa alama za vitufe na hali ya kukamilika pekee. Mwongozo husimama kwenye kurasa nyeti na haufuti maandishi ya mtumiaji.',
      },
    },
    {
      tag: { en: 'GOVERNANCE', sw: 'USIMAMIZI' },
      title: { en: 'Reviewed before release, versioned per pilot', sw: 'Huhakikiwa kabla ya kutolewa, kwa matoleo' },
      body: {
        en: 'Trainer recordings wait in Workplace for editorial review and visual rehearsal. Administrators publish, restore, or withdraw versions and inspect pilot progress.',
        sw: 'Rekodi za wakufunzi husubiri uhakiki na majaribio ndani ya Workplace. Wasimamizi huchapisha, kurejesha, au kuondoa matoleo na kukagua maendeleo.',
      },
    },
    {
      tag: { en: 'ZERO LOCK-IN', sw: 'BILA UTEGEMEZI' },
      title: { en: 'Optional AI, never a dependency', sw: 'AI ni ya hiari, si sharti' },
      body: {
        en: 'Academy, Live Guidance, local tutor hints, and offline exports require zero API keys. Optional server-side AI drafting and explanations are toggled per organization.',
        sw: 'Chuo, Mwongozo Hai, vidokezo vya ndani, na matoleo ya nje ya mtandao havihitaji ufunguo wa AI. AI ya hiari huwashwa tu kwa uamuzi wa taasisi.',
      },
    },
  ],
};

export const offlineCopy = {
  eyebrow: { en: 'Offline-first editions', sw: 'Matoleo bila mtandao' },
  title: {
    en: 'Seven self-contained HTML editions that run with the network unplugged.',
    sw: 'Matoleo saba ya HTML yanayojitegemea na kufanya kazi bila mtandao.',
  },
  body: {
    en: 'Connectivity in field offices, training rooms, and schools is rarely guaranteed. One build command compiles self-contained HTML bundles locked with connect-src "none" — zero external network requests, ready to copy onto a USB drive or share over local Wi-Fi.',
    sw: 'Mtandao katika ofisi za mikoani, kumbi za mafunzo, na shule si wa uhakika kila wakati. Amri moja huunda faili za HTML zinazojitegemea bila maombi yoyote ya mtandao — tayari kunakiliwa kwenye USB au kushirikiwa ndani ya ofisi.',
  },
  bundles: [
    { file: 'Muongozo-Academy.html', desc: { en: 'Public guided & solo lessons', sw: 'Masomo ya kuongozwa na kujitegemea' } },
    { file: 'Muongozo-Live.html', desc: { en: 'Hanki Desk live guidance + local tutor', sw: 'Mwongozo hai wa Hanki Desk + mwalimu wa ndani' } },
    { file: 'Muongozo-Studio.html', desc: { en: 'Lesson recorder & learner HTML exporter', sw: 'Kirekodi cha masomo na utoaji wa faili' } },
    { file: 'Muongozo-Connector.html', desc: { en: 'Warehouse app + Teach Muongozo replay', sw: 'Mfumo wa ghala + rekodi ya Teach Muongozo' } },
    { file: 'Muongozo-Copilot.html', desc: { en: 'Floating bilingual task assistant', sw: 'Msaidizi anayeelea wa lugha mbili' } },
    { file: 'Muongozo-Brain.html', desc: { en: 'Approved-source Knowledge Q&A', sw: 'Maswali na majibu yenye vyanzo rasmi' } },
    { file: 'Muongozo-Studio-9.html', desc: { en: 'Full Workplace trainer & admin sandbox', sw: 'Studio kamili ya wakufunzi na wasimamizi' } },
  ],
};

export const closingCopy = {
  title: {
    en: 'Try a real bilingual walkthrough in thirty seconds.',
    sw: 'Jaribu mwongozo halisi wa lugha mbili ndani ya sekunde thelathini.',
  },
  body: {
    en: 'No sign-up, no browser extension, and no sample data sent off your device.',
    sw: 'Hakuna kujisajili, hakuna kiendelezi cha kivinjari, na hakuna taarifa zinazotumwa nje ya kifaa chako.',
  },
  primaryCta: { en: 'Open Live Guidance', sw: 'Fungua Mwongozo Hai' },
  secondaryCta: { en: 'Start in Academy', sw: 'Anza Chuoni' },
};

export const footerCopy = {
  tagline: {
    en: 'Kiswahili-first digital guidance, live workplace coaching, and offline-ready training.',
    sw: 'Mwongozo wa kidijitali unaoanza na Kiswahili, mafunzo ya kazini, na matoleo bila mtandao.',
  },
  productOf: {
    en: 'A product of',
    sw: 'Bidhaa ya',
  },
  location: {
    en: 'Dar es Salaam, Tanzania',
    sw: 'Dar es Salaam, Tanzania',
  },
  colProduct: { en: 'Product', sw: 'Bidhaa' },
  colWorkplace: { en: 'Workplace & Ops', sw: 'Workplace na Usimamizi' },
  colCompany: { en: 'Hanki Technologies', sw: 'Hanki Technologies' },
};
