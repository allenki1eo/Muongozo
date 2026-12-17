// Practice content only. Portal labels stay in English so learners can match the
// exact label to a Kiswahili explanation. No selectors or executable actions.
export type Language = 'sw' | 'en';
export type Copy = Record<Language, string>;
export type Mode = 'guided' | 'solo';
export type Choice = { id: string; label: string; detail?: string };
export type Step = {
  screen: string;
  context: string;
  choices: Choice[];
  target: string;
  instruction: Copy;
  why: Copy;
  retry: Copy;
};
export type Lesson = {
  id: string;
  name: Copy;
  title: Copy;
  goal: Copy;
  portal: string;
  outcome: Copy;
  steps: Step[];
};

const say = (sw: string, en: string): Copy => ({ sw, en });
const option = (id: string, label: string, detail?: string): Choice => ({ id, label, detail });

function work(solo: boolean): Lesson {
  const task = solo ? 'Prepare lesson plans' : 'Register library books';
  const count = solo ? 12 : 20;
  const total = solo ? 15 : 25;
  return {
    id: 'work',
    name: say('Utendaji kazi', 'Work reports'),
    title: say('Hifadhi rasimu ya taarifa', 'Save a progress draft'),
    goal: solo
      ? say(
          'Umeandaa maandalio 12 ya masomo kati ya 15. Hifadhi rasimu ili uikague baadaye.',
          'You prepared 12 of 15 lesson plans. Save a draft to check later.',
        )
      : say(
          'Umesajili vitabu 20 kati ya 25. Hifadhi rasimu ili uikague kabla ya kuituma.',
          'You registered 20 of 25 books. Save a draft so you can review it before sending.',
        ),
    portal: 'Staff Portal',
    outcome: say(
      'Umehifadhi rasimu. Hakuna taarifa iliyotumwa kwa msimamizi.',
      'Draft saved. No report was sent to a supervisor.',
    ),
    steps: [
      {
        screen: 'Welcome, Asha',
        context: 'Staff workspace',
        choices: [
          option('reports', 'Reports', 'View past reports'),
          option('tasks', 'My Tasks', 'View your assignments'),
          option('profile', 'My Profile', 'Personal details'),
        ],
        target: 'tasks',
        instruction: say(
          'Chagua “My Tasks” ili uone majukumu yako.',
          'Open “My Tasks” to see your assignments.',
        ),
        why: say(
          'Kila jukumu lina lengo lake. Unaandika maendeleo yako ndani ya jukumu husika.',
          'Each assignment has its own target. You record progress against that assignment.',
        ),
        retry: say(
          'Tafuta orodha ya majukumu. “Reports” ina taarifa za awali.',
          'Look for your assignments. Reports contains past updates.',
        ),
      },
      {
        screen: 'My Tasks',
        context: 'Active assignments',
        choices: [
          option('books', 'Register library books', 'Target · 25 books'),
          option('plans', 'Prepare lesson plans', 'Target · 15 plans'),
        ],
        target: solo ? 'plans' : 'books',
        instruction: say('Chagua “' + task + '”.', 'Select “' + task + '”.'),
        why: say(
          'Linganisha jina la jukumu na lengo lake kabla ya kujaza idadi.',
          'Check both the task name and target before recording the count.',
        ),
        retry: say(
          'Angalia tena jukumu ulilopewa na idadi iliyopangwa.',
          'Check the task and the planned total again.',
        ),
      },
      {
        screen: 'Work completed',
        context: task + ' · Target ' + total,
        choices: (solo ? [15, 3, 12] : [5, 20, 25]).map((n) => option(String(n), String(n))),
        target: String(count),
        instruction: say(
          'Chagua ' + count + ', idadi uliyokamilisha.',
          'Choose ' + count + ', the amount completed.',
        ),
        why: say(
          '“Target” ni lengo. “Work completed” ni kiasi cha kazi ulichofanya hadi sasa.',
          'Target is the goal. Work completed is what you have achieved so far.',
        ),
        retry: say(
          'Umefanya kiasi gani hadi sasa? Tofautisha kazi iliyokamilika na iliyobaki.',
          'How much have you done? Distinguish completed work from what remains.',
        ),
      },
      {
        screen: 'Review update',
        context: task + ' · ' + count + ' / ' + total + ' completed',
        choices: [
          option('submit', 'Submit for review', 'Send to supervisor'),
          option('draft', 'Save draft', 'Keep for editing'),
        ],
        target: 'draft',
        instruction: say(
          'Chagua “Save draft” ili uhakiki taarifa baadaye.',
          'Choose “Save draft” to review it later.',
        ),
        why: say(
          'Rasimu inaweza kuhaririwa kabla ya kuwasilishwa kwa msimamizi.',
          'You can edit a draft before sharing it with a supervisor.',
        ),
        retry: say(
          '“Submit” ingetuma taarifa. Hapa unahitaji rasimu tu. Hakuna kilichotumwa.',
          'Submit would send the update. You only need a draft. Nothing was sent.',
        ),
      },
    ],
  };
}

function receipt(solo: boolean): Lesson {
  const month = solo ? 'October' : 'September';
  const amount = solo ? '85,000' : '60,000';
  return {
    id: 'receipt',
    name: say('Risiti za kodi', 'Tax receipts'),
    title: say('Tafuta risiti ya malipo', 'Find a payment receipt'),
    goal: say(
      'Tafuta risiti ya malipo ya TSh ' +
        amount +
        ' ya mwezi wa ' +
        (solo ? 'Oktoba' : 'Septemba') +
        '. Fungua risiti bila kufanya malipo mapya.',
      'Find and view the ' + month + ' receipt for TSh ' + amount + ' without making another payment.',
    ),
    portal: 'Tax Portal',
    outcome: say(
      'Umepata risiti ya mfano. Hakuna malipo mapya yaliyofanyika.',
      'You found the sample receipt. No new payment was made.',
    ),
    steps: [
      {
        screen: 'My services',
        context: 'Taxpayer workspace',
        choices: [
          option('payments', 'Payments', 'History and receipts'),
          option('filing', 'Returns', 'Filing history'),
          option('mail', 'Messages', 'Notices and letters'),
        ],
        target: 'payments',
        instruction: say(
          'Fungua “Payments” ili uone taarifa za malipo.',
          'Open “Payments” for payment records.',
        ),
        why: say(
          'Risiti inahusiana na malipo. “Returns” ni sehemu ya taarifa za kodi zilizowasilishwa.',
          'Receipts belong with payment records. Returns lists your filings.',
        ),
        retry: say(
          'Unatafuta uthibitisho wa malipo yaliyofanyika.',
          'Look for proof of a previous payment.',
        ),
      },
      {
        screen: 'Payments',
        context: 'Select a service',
        choices: [
          option('new', 'New payment'),
          option('history', 'Payment history'),
          option('due', 'Outstanding bills'),
        ],
        target: 'history',
        instruction: say(
          'Chagua “Payment history” kuona malipo ya awali.',
          'Choose “Payment history” for previous payments.',
        ),
        why: say(
          'Angalia historia ya malipo kabla ya kuanza malipo mengine.',
          'Check payment history before starting a new payment.',
        ),
        retry: say(
          'Malipo haya yameshafanyika. Tafuta orodha ya malipo ya awali.',
          'This payment was already made. Look for past payments.',
        ),
      },
      {
        screen: 'Payment history',
        context: 'Sample records · 2026',
        choices: [
          option('oct', 'October · TSh 85,000', 'Paid'),
          option('pending', month + ' · TSh ' + amount, 'Pending'),
          option('sep', 'September · TSh 60,000', 'Paid'),
        ],
        target: solo ? 'oct' : 'sep',
        instruction: say(
          'Chagua “' + month + ' · TSh ' + amount + '” yenye hali ya “Paid”.',
          'Choose the ' + month + ' entry for TSh ' + amount + ' marked “Paid”.',
        ),
        why: say(
          'Hakikisha mwezi, kiasi na hali ya malipo vinalingana. “Pending” maana yake ni kuwa malipo bado yanashughulikiwa.',
          'Match the month, amount and status. Pending means processing is incomplete.',
        ),
        retry: say(
          'Kagua mwezi, kiasi na hali. Rekodi unayotafuta inaonyesha malipo yamekamilika.',
          'Check the month, amount and status. You need a completed payment.',
        ),
      },
      {
        screen: 'Payment details',
        context: month + ' · TSh ' + amount + ' · Paid',
        choices: [option('bill', 'View bill'), option('receipt', 'View receipt')],
        target: 'receipt',
        instruction: say(
          'Chagua “View receipt” kufungua risiti.',
          'Choose “View receipt” to open the receipt.',
        ),
        why: say(
          'Bili inaonyesha kiasi cha kulipa. Risiti inaonyesha malipo yaliyofanyika.',
          'A bill shows the amount due. A receipt records payment.',
        ),
        retry: say(
          'Hiyo ni bili. Chagua hati inayoonyesha malipo yaliyofanyika.',
          'That is a bill. Find the record of payment.',
        ),
      },
    ],
  };
}

function transfer(solo: boolean): Lesson {
  return {
    id: 'bank',
    name: say('Benki', 'Banking'),
    title: say('Kagua ombi la kutuma pesa', 'Check a transfer request'),
    goal: say(
      'Unataka kumtumia Asha M. TSh 45,000. Linganisha taarifa na usiendelee ukiona tofauti.',
      'You intend to send TSh 45,000 to Asha M. Check the details and stop if anything differs.',
    ),
    portal: 'Banking Demo',
    outcome: say(
      'Umegundua tofauti na kusitisha ombi. Hakuna pesa iliyotumwa.',
      'You spotted the mismatch and cancelled the request. No money was sent.',
    ),
    steps: [
      {
        screen: 'My account',
        context: 'One request awaiting review',
        choices: [
          option('statement', 'Account statement'),
          option('new', 'New transfer'),
          option('review', 'Review requests'),
        ],
        target: 'review',
        instruction: say(
          'Chagua “Review requests” kukagua ombi lililopo.',
          'Choose “Review requests” to check the existing request.',
        ),
        why: say(
          'Ombi la kutuma pesa tayari limeandaliwa kwenye mfano huu.',
          'There is already a transfer request in this exercise.',
        ),
        retry: say('Tafuta ombi linalosubiri kukaguliwa.', 'Look for the request awaiting review.'),
      },
      {
        screen: 'Check recipient',
        context: solo ? 'Recipient · Asha M.' : 'Recipient · Asha N.',
        choices: [option('same', 'Name matches'), option('different', 'Name differs')],
        target: solo ? 'same' : 'different',
        instruction: say(
          solo
            ? 'Jina linalingana. Chagua “Name matches”.'
            : 'Angalia herufi ya mwisho. Chagua “Name differs”.',
          solo
            ? 'The name matches. Choose “Name matches”.'
            : 'Check the last initial. Choose “Name differs”.',
        ),
        why: say(
          'Hapa unalinganisha jina tu. Bado hujathibitisha muamala.',
          'This step compares names only. It does not authorise a transfer.',
        ),
        retry: say(
          'Linganisha herufi ya mwisho na jina Asha M.',
          'Compare the last initial with Asha M.',
        ),
      },
      {
        screen: 'Check amount',
        context: solo ? 'Amount · TSh 450,000' : 'Amount · TSh 45,000',
        choices: [option('same', 'Amount matches'), option('different', 'Amount differs')],
        target: solo ? 'different' : 'same',
        instruction: say(
          solo
            ? 'Kuna sifuri ya ziada. Chagua “Amount differs”.'
            : 'Kiasi kinalingana. Chagua “Amount matches”.',
          solo
            ? 'There is an extra zero. Choose “Amount differs”.'
            : 'Choose “Amount matches”. The amount matches.',
        ),
        why: say(
          'Sifuri moja ya ziada inabadilisha 45,000 kuwa 450,000.',
          'One extra zero changes 45,000 into 450,000.',
        ),
        retry: say(
          'Kiasi ulichokusudia ni TSh 45,000. Hesabu sifuri tena.',
          'You intended TSh 45,000. Count the zeros again.',
        ),
      },
      {
        screen: 'Review request',
        context: solo ? 'Asha M. · TSh 450,000' : 'Asha N. · TSh 45,000',
        choices: [option('cancel', 'Cancel request'), option('continue', 'Continue')],
        target: 'cancel',
        instruction: say(
          'Chagua “Cancel request” kwa sababu kuna tofauti.',
          'Choose “Cancel request” because one detail differs.',
        ),
        why: say(
          'Hakiki mpokeaji na kiasi kabla ya kuendelea. Usimpe mtu mwingine PIN au OTP yako.',
          'Verify both recipient and amount. Never share your PIN or one-time code.',
        ),
        retry: say(
          'Kuna tofauti. Sitisha ombi hili la mfano. Hakuna pesa iliyotumwa.',
          'There is a mismatch. Stop this sample request. No money was sent.',
        ),
      },
    ],
  };
}

export const lessons = [work, receipt, transfer].map((make) => ({
  guided: make(false),
  solo: make(true),
}));
