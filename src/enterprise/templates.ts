import { sample, type Guide } from './model';

export const templates: { app: string; title: string; description: string; guide: Guide }[] = [
  {
    app: 'warehouse-v1',
    title: 'Hanki Warehouse',
    description: 'Find the Moshi delivery in the practice site included with Workplace.',
    guide: sample,
  },
  {
    app: 'inventory-v1',
    title: 'Stock lookup',
    description:
      'Check the carton count in the inventory example or an approved site with matching controls.',
    guide: {
      name: 'Check stock · Angalia bidhaa',
      finish: 'done',
      steps: [
        {
          screen: 'home',
          target: 'open',
          sw: 'Chagua “View stock” kuangalia bidhaa zilizopo.',
          en: 'Choose “View stock” to check the available stock.',
          whySw: 'Hapa utaona idadi ya katoni zilizopo.',
          whyEn: 'This view shows the available cartons.',
        },
      ],
    },
  },
  {
    app: 'dispatch-v1',
    title: 'Dispatch register',
    description:
      'Adapt this two-step route to a fleet portal. The site owner must add the matching controls.',
    guide: {
      name: 'Trip details · Taarifa za safari',
      finish: 'details',
      steps: [
        {
          screen: 'depot',
          target: 'trips',
          sw: 'Chagua “Safari” kwenye menyu.',
          en: 'Choose “Safari” in the menu.',
          whySw: 'Hapa utaona orodha ya safari.',
          whyEn: 'This opens the trip register.',
        },
        {
          screen: 'register',
          target: 'view-trip',
          sw: 'Chagua “Angalia” kwenye safari ya kwenda Arusha.',
          en: 'Choose “Angalia” on the trip to Arusha.',
          whySw: 'Hakikisha unakoenda ni Arusha kabla ya kufungua taarifa.',
          whyEn: 'Check the destination before viewing the trip.',
        },
      ],
    },
  },
];

export function draftProblem(draft: Guide) {
  const ids = [draft.finish, ...draft.steps.map((s) => s.screen)];
  if ([...ids, ...draft.steps.map((s) => s.target)].some((v) => !/^[a-z][a-z0-9-]{0,39}$/.test(v)))
    return 'Use a letter first, then lower-case letters, numbers or hyphens for every ID (up to 40 characters).';
  if (new Set(ids).size !== ids.length) return 'Give each screen and the finish a different ID.';
  if (
    [draft.name, ...draft.steps.flatMap((s) => [s.sw, s.en, s.whyEn, s.whySw])].some(
      (v) => !v.trim() || /[<>]|[\x00-\x1F]/.test(v),
    )
  )
    return 'Add a name and both languages for each step. Use single lines without angle brackets.';
  return '';
}
