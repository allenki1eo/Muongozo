import type { Copy } from '../live/workflows';

const hint = (sw: string, en: string): Copy => ({ sw, en });
// Explicitly reviewed visual landmarks in hanki-desk@1. No page text or
// data from form fields is used to construct help or support notes.
export const hints: Record<string, Copy> = {
  home: hint(
    'Chagua “Overview”, kitufe cha kwanza chini ya Hanki Desk.',
    'Choose “Overview”, the first tab below Hanki Desk.',
  ),
  work: hint(
    'Angalia chini ya Hanki Desk. “My work” ni kitufe cha pili, kati ya “Overview” na “Documents”.',
    'Look below Hanki Desk. “My work” is the second tab, between “Overview” and “Documents”.',
  ),
  edit: hint(
    'Tafuta “December stock count”. Chini yake kuna kitufe cha “Update”.',
    'Find “December stock count”. Use the “Update” button underneath.',
  ),
  sample: hint(
    'Kwenye “Boxes counted”, chagua “Use sample” kwanza. Namba 42 itaonekana badala ya mstari.',
    'In “Boxes counted”, choose “Use sample” first. The dash will change to 42.',
  ),
  save: hint(
    'Hakikisha unaona 42 / 50. “Save draft” iko chini ya idadi hiyo.',
    'Check that you see 42 / 50. “Save draft” is below that count.',
  ),
  files: hint(
    'Tafuta alama ya folda chini ya Hanki Desk. “Documents” ni kitufe cha tatu kutoka kushoto.',
    'Look for the folder icon below Hanki Desk. “Documents” is the third tab from the left.',
  ),
  october: hint(
    'Kitufe cha “October 2026” kiko kushoto mwa “November 2026”.',
    'The “October 2026” button is to the left of “November 2026”.',
  ),
  november: hint(
    'Chini ya “Documents” kuna miezi miwili. Chagua “November 2026” upande wa kulia.',
    'There are two months under “Documents”. Choose “November 2026” on the right.',
  ),
  openReceipt: hint(
    'Tafuta “Fuel” na tarehe 18 Novemba. Kitufe cha “View receipt” kiko chini ya tarehe.',
    'Find “Fuel” and the date 18 November. “View receipt” is below the date.',
  ),
  courses: hint(
    'Kwenye menyu ya juu, tafuta “Training” mwisho upande wa kulia.',
    'Look at the right end of the top menu for “Training”.',
  ),
  safety: hint(
    '“Workplace safety” ni somo la kwanza, lenye alama ya ngao.',
    '“Workplace safety” is the first class, marked with a shield.',
  ),
  excel: hint(
    'Angalia orodha ya masomo. “Excel basics” iko chini ya “Workplace safety”.',
    'In the class list, “Excel basics” is below “Workplace safety”.',
  ),
  bookmark: hint(
    'Tafuta kitufe chenye alama ya utepe chini ya maelezo ya “Excel basics”.',
    'Look for a button with a ribbon icon below the “Excel basics” description.',
  ),
  'quick-files': hint(
    'Chini ya “Quick access”, chagua mstari wa pili, “Office records”.',
    'Under “Quick access”, choose the second row, “Office records”.',
  ),
  'quick-work': hint(
    'Chini ya “Quick access”, chagua mstari wa kwanza, “December stock count”.',
    'Under “Quick access”, choose the first row, “December stock count”.',
  ),
  'quick-courses': hint(
    'Chini ya “Quick access”, chagua mstari wa mwisho, “Learning centre”.',
    'Under “Quick access”, choose the last row, “Learning centre”.',
  ),
};
