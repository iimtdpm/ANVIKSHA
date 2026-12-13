import { useState } from 'react';
import { Button } from '../components/ui/Button';
const forms = [
  {
    brief:
      'A Jaipur café can cater 400 meals at ₹120. Ingredients and labour cost ₹90 per meal. Delivery costs ₹14,000 per event.',
    answers: ['Gain ₹12,000', 'Lose ₹2,000', 'Break even'],
    key: 1,
    why: '400 × ₹30 − ₹14,000 = −₹2,000.',
  },
  {
    brief:
      'A Kochi printer can supply 300 brochures at ₹80 each. Printing costs ₹60 per copy and the courier charges ₹5,000 for the order.',
    answers: ['Lose ₹5,000', 'Gain ₹6,000', 'Gain ₹1,000'],
    key: 2,
    why: '300 × ₹20 − ₹5,000 = ₹1,000.',
  },
];
export default function Transfer({ code, count }: { code: string; count: number }) {
  const name = 'transfer-v1:' + code;
  const [records, save] = useState<number[]>(() => JSON.parse(localStorage.getItem(name) || '[]'));
  const sequence = code.endsWith('-B') ? [forms[1]!, forms[0]!] : forms;
  const form = sequence[records.length];
  const marks = records.map((n, i) => Number(sequence[i]!.key === n));
  return (
    <details className="mt-4">
      <summary>AI-free transfer check · before and after</summary>
      <p>
        Work alone. Use only the information below. The checks are separate from Kasauti and stored on this
        device.
      </p>
      {!form ? (
        <>
          <p>
            Before {marks[0]}/1 · After {marks[1]}/1. Two short items cannot establish a learning gain.
          </p>
          {sequence.map((f, i) => (
            <p key={i}>
              {f.brief} You chose {f.answers[records[i]!]}. {f.why}
            </p>
          ))}
        </>
      ) : records.length === 1 && count === 0 ? (
        <p>First response saved. Complete a case with this code and debrief before returning.</p>
      ) : count > 0 && !records.length ? (
        <p>
          A case is already complete for this code. Use a new class code before your next round to record a
          baseline.
        </p>
      ) : (
        <>
          <p>{form.brief} What incremental result should the owner expect?</p>
          {form.answers.map((a, i) => (
            <Button
              key={i}
              variant="secondary"
              onClick={() => {
                const next = [...records, i];
                localStorage.setItem(name, JSON.stringify(next));
                save(next);
              }}
            >
              {a}
            </Button>
          ))}
        </>
      )}
    </details>
  );
}
