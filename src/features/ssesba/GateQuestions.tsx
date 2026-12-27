import { gateChecks, type GateState, type Lang } from "@/lib/ssesba-data";

const text = {
  ar: { met: "متحقق", notMet: "غير متحقق" },
  en: { met: "Met", notMet: "Not met" },
} as const;

/** أسئلة بوابة الأهلية: لا إجابة مفترضة، فالبند غير المُجاب يبقى ظاهرًا بلا اختيار. */
export function GateQuestions({
  lang,
  gate,
  onChange,
  idPrefix,
}: {
  lang: Lang;
  gate: GateState;
  onChange: (gate: GateState) => void;
  idPrefix: string;
}) {
  const t = text[lang];
  return (
    <div className="divide-y">
      {gateChecks.map((check) => {
        const labelId = `${idPrefix}-${check.id}-label`;
        return (
          <div
            key={check.id}
            role="radiogroup"
            aria-labelledby={labelId}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2"
          >
            <span id={labelId} className="text-sm leading-6">
              {check[lang]}
            </span>
            <span className="flex gap-4">
              {([true, false] as const).map((value) => (
                <label
                  key={String(value)}
                  className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"
                >
                  <input
                    type="radio"
                    name={`${idPrefix}-${check.id}`}
                    checked={gate[check.id] === value}
                    onChange={() => onChange({ ...gate, [check.id]: value })}
                  />
                  {value ? t.met : t.notMet}
                </label>
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}
