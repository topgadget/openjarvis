'use client';

import { useState } from 'react';
import type { QuizQuestion } from '@/lib/content';
import { t, type Lang } from '@/lib/i18n';

export function Quiz({ questions, lang }: { questions: QuizQuestion[]; lang: Lang }) {
  const [picked, setPicked] = useState<Record<string, number | null>>({});
  const score = questions.filter((q) => picked[q.id] === q.answer).length;

  return (
    <div className="my-3">
      {questions.map((q, i) => {
        const sel = picked[q.id];
        const done = sel !== null && sel !== undefined;
        return (
          <div key={q.id} className="border rounded-[10px] px-4 py-3 mb-3">
            <p className="font-medium">
              {i + 1}. {q.question}
            </p>
            <ul className="mt-2">
              {q.options.map((opt, idx) => {
                const isRight = done && idx === q.answer;
                const isWrong = done && idx === sel;
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => setPicked((p) => ({ ...p, [q.id]: idx }))}
                      className="block text-left px-3 py-2 rounded-[8px] border"
                      style={{
                        width: '100%',
                        background: isRight
                          ? 'color-mix(in srgb, var(--c-accent) 12%, transparent)'
                          : isWrong
                            ? 'color-mix(in srgb, var(--c-danger) 12%, transparent)'
                            : 'transparent',
                      }}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  </li>
                );
              })}
            </ul>
            {done && (
              <p className="text-sm mt-2">
                {sel === q.answer ? '✓ ' : `✗ ${t(lang, 'answer')}: ${String.fromCharCode(65 + q.answer)}. `}
                {q.explain}
              </p>
            )}
          </div>
        );
      })}
      <p className="text-sm text-[var(--c-muted)]">
        {score} / {questions.length}
      </p>
    </div>
  );
}
