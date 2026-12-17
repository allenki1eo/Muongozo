// Only reviewed IDs cross the host boundary. All display copy lives here.
export const tasks = ['report', 'receipt', 'training'] as const;
export type Task = (typeof tasks)[number];
export type Copy = { sw: string; en: string };
const say = (sw: string, en: string): Copy => ({ sw, en });
export const titles = {
  report: say('Hifadhi rasimu ya ripoti', 'Save a report draft'),
  receipt: say('Tafuta risiti ya Novemba', 'Find the November receipt'),
  training: say('Hifadhi somo la Excel', 'Bookmark the Excel class'),
};
export const screens = [
  'home',
  'work',
  'edit',
  'ready',
  'draft',
  'files',
  'october',
  'november',
  'receipt',
  'courses',
  'safety',
  'excel',
  'bookmarked',
  'private',
] as const;
export type Screen = (typeof screens)[number];
export function isScreen(value: string | undefined): value is Screen {
  return screens.some((s) => s === value);
}

function cue(target: string, position: number, text: Copy, why: Copy) {
  return { target, position, text, why };
}

const routes = {
  report: {
    start: cue(
      'work',
      1,
      say('Chagua “My work” kuona majukumu yako.', 'Choose “My work” to see your assignments.'),
      say(
        'Kila jukumu lina ripoti yake. Unaweza kuanza rasimu na kuihariri baadaye.',
        'Each assignment has its own report. A draft lets you return and edit later.',
      ),
    ),
    steps: {
      work: cue(
        'edit',
        2,
        say(
          'Fungua “December stock count” kwa kubonyeza “Update”.',
          'Choose “Update” for the December stock count.',
        ),
        say(
          'Kagua mwezi kabla ya kuandika taarifa.',
          'Check the reporting month before making an update.',
        ),
      ),
      edit: cue(
        'sample',
        3,
        say(
          'Chagua “Use sample” kujaza idadi ya masanduku yaliyohesabiwa.',
          'Choose “Use sample” to fill the number of boxes counted.',
        ),
        say(
          'Lengo ni masanduku 50. Hesabu iliyokamilika ni 42.',
          'The target is 50 boxes. Only 42 have been counted.',
        ),
      ),
      ready: cue(
        'save',
        4,
        say('Kagua idadi, kisha chagua “Save draft”.', 'Check the count, then choose “Save draft”.'),
        say(
          'Rasimu inabaki hapa. Haimfikii msimamizi.',
          'A draft stays here. Nothing goes to a supervisor.',
        ),
      ),
    },
    finish: 'draft',
    result: say(
      'Umehifadhi rasimu ya Desemba. Hakuna ripoti iliyotumwa.',
      'December draft saved. No report was submitted.',
    ),
  },
  receipt: {
    start: cue(
      'files',
      1,
      say(
        'Fungua “Documents” kutafuta risiti ya Novemba.',
        'Open “Documents” to find the November receipt.',
      ),
      say(
        'Risiti zilizohifadhiwa zipo kwenye nyaraka za ofisi.',
        'The office keeps receipts in the document library.',
      ),
    ),
    steps: {
      files: cue(
        'november',
        2,
        say(
          'Chagua “November 2026” kwenye orodha ya miezi.',
          'Choose “November 2026” from the month list.',
        ),
        say(
          'Kila mwezi una nyaraka zake. Angalia mwezi na mwaka.',
          'Each month has its own records. Check both the month and year.',
        ),
      ),
      october: cue(
        'november',
        2,
        say(
          'Umefungua Oktoba. Badili mwezi uwe “November 2026”.',
          'You opened October. Switch to “November 2026”.',
        ),
        say('Risiti unayotafuta ni ya Novemba.', 'The receipt you need is from November.'),
      ),
      november: cue(
        'openReceipt',
        3,
        say(
          'Bonyeza “View receipt” kuona risiti ya mafuta.',
          'Choose “View receipt” to open the fuel receipt.',
        ),
        say(
          'Angalia tarehe, aina ya hati na kiasi kabla ya kutumia risiti.',
          'Check the date, document type and amount before using a receipt.',
        ),
      ),
    },
    finish: 'receipt',
    result: say(
      'Umefungua risiti ya mafuta ya Novemba. Hujafanya malipo mapya.',
      'You opened the November fuel receipt. No new payment was made.',
    ),
  },
  training: {
    start: cue(
      'courses',
      1,
      say('Fungua “Training” kuona masomo yanayopatikana.', 'Open “Training” to see available classes.'),
      say('Masomo ya ofisi yameorodheshwa kwa mada.', 'Office classes are organised by subject.'),
    ),
    steps: {
      courses: cue(
        'excel',
        2,
        say('Chagua “Excel basics” kuona maelezo ya somo.', 'Open “Excel basics” for class details.'),
        say(
          'Somo hili linaeleza jinsi ya kujumlisha takwimu kwenye jedwali.',
          'This class covers adding figures in a spreadsheet.',
        ),
      ),
      safety: cue(
        'courses',
        1,
        say(
          'Hili ni somo la usalama. Rudi “Training” kutafuta Excel.',
          'This is a safety class. Return to “Training” to find Excel.',
        ),
        say(
          'Unaweza kubadili somo bila kupoteza mwongozo.',
          'You can change classes without losing the guide.',
        ),
      ),
      excel: cue(
        'bookmark',
        3,
        say(
          'Chagua “Bookmark” kuhifadhi somo kwa ajili ya baadaye.',
          'Choose “Bookmark” to save this class for later.',
        ),
        say(
          'Alama hii inakusaidia kupata somo tena. Hujajiandikisha.',
          'A bookmark helps you find the class again. It does not enrol you.',
        ),
      ),
    },
    finish: 'bookmarked',
    result: say(
      'Somo la Excel limehifadhiwa kwenye orodha yako.',
      'Excel basics is now in your saved classes.',
    ),
  },
};

export type Step = ReturnType<typeof cue>;
export type Plan =
  { kind: 'step'; step: Step; total: number; recover: boolean } | { kind: 'done'; result: Copy };

export function plan(task: Task, screen: Exclude<Screen, 'private'>): Plan {
  const route = routes[task];
  if (route.finish === screen) return { kind: 'done', result: route.result };
  const steps: Partial<Record<Screen, Step>> = route.steps;
  const step = steps[screen] ?? route.start;
  return {
    kind: 'step',
    step,
    total: task === 'report' ? 4 : 3,
    recover: screen !== 'home' && (!steps[screen] || screen === 'october' || screen === 'safety'),
  };
}
