import type { Copy, Task } from '../live/workflows';

// Reviewed answers about the three built-in exercises. A Studio lesson uses
// its own step text and reasons and cannot inherit these task assumptions.
const facts: Record<Task, { pattern: RegExp; answer: Copy }[]> = {
  receipt: [
    {
      pattern:
        /\b(how much|amount|bei gani|kiasi gani|shilingi ngapi|gharama|lita ngapi|litres|liters)\b/,
      answer: {
        sw: 'Kwenye mfano huu, risiti ya mafuta inaonyesha lita 20 kwa TSh 64,000. Linganisha kiasi hicho na tarehe 18 Novemba 2026.',
        en: 'The sample fuel receipt shows 20 litres for TSh 64,000. Check that amount against the date 18 November 2026.',
      },
    },
    {
      pattern:
        /\b(tarehe|mwezi gani|why november|kwa nini novemba|which month|what date|which date|when was|why not october|kwanini novemba)\b/,
      answer: {
        sw: 'Risiti ya mafuta ni ya tarehe 18 Novemba 2026. Rekodi ya Oktoba ni ya vifaa vya ofisi.',
        en: 'The fuel receipt is dated 18 November 2026. The October record is for stationery.',
      },
    },
    {
      pattern: /\b(charged|charge me|malipo mapya|nitatozwa|makes a payment|new payment)\b/,
      answer: {
        sw: 'Kufungua risiti ya mfano hakuanzishi malipo. Unaangalia rekodi iliyopo.',
        en: 'Opening this sample receipt just displays an existing record. It cannot create a payment.',
      },
    },
  ],
  report: [
    {
      pattern: /\b(how many|how much|mangapi|ngapi|idadi|why 42|kwa nini 42|kwanini 42|42|50)\b/,
      answer: {
        sw: 'Lengo ni masanduku 50. Umehesabu 42, kwa hiyo yamebaki 8. Kwenye rasimu, weka idadi iliyohesabiwa pekee.',
        en: 'The target is 50 boxes. You counted 42, leaving 8. The draft records only the boxes already counted.',
      },
    },
    {
      pattern:
        /\b(sent|send it|supervisor|manager|msimamizi|itatumwa|imetumwa|rasimu ni nini|what is a draft|who can see|nani anaona)\b/,
      answer: {
        sw: 'Rasimu ni nakala ya kazi ambayo bado hujatuma. Katika zoezi hili, “Save draft” haipeleki ripoti kwa msimamizi.',
        en: 'A draft is a working copy. In this exercise, “Save draft” does not send anything to a supervisor.',
      },
    },
  ],
  training: [
    {
      pattern:
        /\b(enrol|enroll|enrolled|register|registered|kujiandikisha|nimejiandikisha|nisajili|nimesajiliwa|nimejisajili|meaning of bookmark|what is a bookmark|bookmark ni nini)\b/,
      answer: {
        sw: '“Bookmark” huweka somo kwenye orodha yako ili ulipate baadaye. Bado hujajiandikisha.',
        en: '“Bookmark” adds a class to your saved list so you can find it later. It does not enrol you.',
      },
    },
    {
      pattern: /\b(how long|minutes|muda gani|dakika ngapi|what will i learn|nitajifunza nini)\b/,
      answer: {
        sw: '“Excel basics” huchukua dakika 15. Utajifunza kujumlisha safu ya namba na kukagua jumla ya mwezi.',
        en: '“Excel basics” takes 15 minutes. You practise adding a column and checking a monthly stock total.',
      },
    },
  ],
};
export function factFor(task: Task, text: string) {
  return facts[task].find((row) => row.pattern.test(text))?.answer;
}
