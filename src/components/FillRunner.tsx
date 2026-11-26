'use client';

import { useState } from 'react';
import { FILL_VARIANTS, gradeFill, type FillTask, type FillVariant } from '@/lib/fill';

const NUMBERS = ['2.1', '2.2', '2.3', '2.4'];

export default function FillRunner({ tasks, subject }: { tasks: FillTask[]; subject: string }) {
  const [variant, setVariant] = useState<FillVariant>('A');
  const [number, setNumber] = useState('2.1');
  const [entered, setEntered] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState(false);

  const task = tasks.find((t) => t.variant === variant && t.number === number);
  const result = task && graded ? gradeFill(task, entered) : null;

  function select(nextVariant: FillVariant, nextNumber: string) {
    setVariant(nextVariant);
    setNumber(nextNumber);
    setEntered({});
    setGraded(false);
  }

  function next() {
    const i = NUMBERS.indexOf(number);
    if (i < NUMBERS.length - 1) select(variant, NUMBERS[i + 1]);
    else if (variant !== 'D') select(FILL_VARIANTS[FILL_VARIANTS.indexOf(variant) + 1], '2.1');
  }

  return (
    <div>
      <div className="filter-tabs" aria-label="Хувилбар сонгох">
        {FILL_VARIANTS.map((v) => (
          <button key={v} type="button" aria-label={`Хувилбар ${v}`} aria-pressed={variant === v} onClick={() => select(v, number)}>
            <span className="variant-long">Хувилбар </span>{v}
          </button>
        ))}
      </div>

      <div className="filter-tabs mt-3" aria-label="Даалгавар сонгох">
        {NUMBERS.map((n) => (
          <button key={n} type="button" aria-pressed={number === n} onClick={() => select(variant, n)}>
            {n}
          </button>
        ))}
      </div>

      {!task ? (
        <p className="mt-6 text-[14px] text-muted">Энэ даалгавар хараахан нэмэгдээгүй байна.</p>
      ) : (
        <>
          <p className="mt-4 text-[13px] text-muted">
            Зурган дээрх хайрцагласан үсэг бүрт 0–9 хүртэлх цифр оруулна уу. Зургийг томруулж харахын тулд товшино уу.
          </p>
          {task.pages.map((page) => (
            <a key={page} href={page} target="_blank" rel="noreferrer" className="mt-3 block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={page} alt={`${variant} хувилбар, ${number} даалгаврын эх сурвалж`} className="fill-page w-full rounded-xl border border-line" style={{ aspectRatio: subject === 'chemistry' ? 980 / 1268 : 953 / 1348 }} loading="lazy" />
            </a>
          ))}

          <div className="mt-5 flex flex-wrap gap-3">
            {task.letters.map((letter) => {
              const state = result?.results[letter];
              return (
                <label key={letter} className="flex flex-col items-center gap-1 text-[12px] text-muted">
                  <span>{letter}</span>
                  <input
                    aria-label={`${letter}-д харгалзах цифр`}
                    inputMode="numeric"
                    pattern="[0-9]"
                    maxLength={1}
                    value={entered[letter] ?? ''}
                    onChange={(event) => {
                      setEntered((current) => ({ ...current, [letter]: event.target.value.replace(/\D/g, '').slice(0, 1) }));
                      setGraded(false);
                    }}
                    className={`h-12 w-12 rounded-xl border bg-surface text-center text-[20px] text-ink outline-none focus:border-ink ${state === true ? 'border-green-500' : state === false ? 'border-red-500' : 'border-line'}`}
                  />
                  {state === false && <span className="text-[12px] text-crayon-red">{task.answers[letter]}</span>}
                </label>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-primary" onClick={() => setGraded(true)} disabled={graded}>
              Шалгах
            </button>
            <button type="button" className="btn btn-ghost" onClick={next}>
              Дараагийн даалгавар →
            </button>
            {result && (
              <p className="text-[14px] text-muted" role="status">
                {result.total ? `Зөв: ${result.correct} / ${result.total}` : 'Энэ даалгаврын хариулт хараахан баталгаажаагүй байна.'}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
