import { sample, type Guide, type Step } from './model';

export type Transition = { screen: string; target: string; to: string };
export function suggestedStep(name: string, edge: Transition): Step {
  const { screen, target } = edge;
  const known = sample.steps.find(
    (s, i) =>
      s.target === target &&
      screen === s.screen &&
      (sample.steps[i + 1]?.screen ?? sample.finish) === edge.to,
  );
  if (name === 'warehouse-v1' && known) return { ...known };
  if (name === 'gallery-v1' && target === 'next-slide')
    return {
      screen,
      target,
      sw: 'Chagua mshale wa kulia kuona picha inayofuata.',
      en: 'Choose the right arrow to see the next screenshot.',
      whySw: 'Unaweza kulinganisha picha za mradi bila kuondoka kwenye ukurasa.',
      whyEn: 'This lets you compare project screenshots without leaving the page.',
    };
  if (target === 'open' && edge.to === 'done' && name === 'inventory-v1')
    return {
      screen,
      target,
      sw: 'Chagua “View stock” kuona bidhaa zilizopo.',
      en: 'Choose “View stock” to check available goods.',
      whySw: 'Hakiki idadi ya katoni kabla ya kuagiza zaidi.',
      whyEn: 'Check the carton count before placing another order.',
    };
  const label = target.replaceAll('-', ' ');
  return {
    screen,
    target,
    sw: 'Chagua kitufe kilichoangaziwa (' + label + ').',
    en: 'Choose the highlighted control (' + label + ').',
    whySw: 'Hatua hii inafungua sehemu inayofuata. Hakikisha uko kwenye ukurasa sahihi.',
    whyEn: 'This opens the next part of the task. Check that you are on the expected screen.',
  };
}

// Model output can suggest prose only. All routing is taken from the original demonstration.
export function applySuggestions(source: Guide, raw: string): Guide {
  const input = JSON.parse(raw);
  if (!Array.isArray(input) || input.length !== source.steps.length)
    throw Error('Unexpected step count');
  return {
    ...source,
    steps: source.steps.map((step, i) => {
      const line = input[i];
      const read = (key: string, max: number) => {
        const value = line?.[key];
        if (
          typeof value !== 'string' ||
          !value.trim() ||
          value.length > max ||
          /[<>\x00-\x1f]|https?:|www\.|\b(?:password|pin|otp|nenosiri|nywila)\b/i.test(value)
        )
          throw Error('Invalid copy');
        return value.trim();
      };
      return {
        ...step,
        sw: read('sw', 200),
        en: read('en', 200),
        whySw: read('whySw', 300),
        whyEn: read('whyEn', 300),
      };
    }),
  };
}
