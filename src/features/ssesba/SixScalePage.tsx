import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Download, Loader2, Printer, Scale, ShieldAlert, Wrench } from "lucide-react";
import { GateQuestions } from "@/features/ssesba/GateQuestions";
import { SiteShell } from "@/features/ssesba/SiteShell";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  axes,
  complianceLevelForScore,
  complianceLevels,
  gateChecks,
  defaultScreenBasis,
  methodologyVersion,
  screenBases,
  screenLabel,
  missingInputs,
  screeningOutcomes,
  type AxisScores,
  type FinancialFigures,
  type GateState,
  type Lang,
  type ScreenBasis,
} from "@/lib/ssesba-data";
import { evaluateCompanySixScale } from "@/lib/ssesba.functions";

const l10n = {
  ar: {
    eyebrow: "أداة تدقيق شرعي استرشادية",
    title: "المقياس السداسي للامتثال الشرعي",
    intro:
      "قيّم امتثال شركة وفق المستويات الستة الموحدة (100 إلى أقل من 45) مع تطبيق المعايير القطاعية للقطاع الأولي أو الثانوي أو الخدمي. تُطبَّق بوابة الأهلية وحدود الفرز المالي حتميًا أولًا، ثم يقترح الذكاء الاصطناعي درجات المحاور الستة، وتحسب المنصة الدرجة المرجّحة والمستوى والتطهير حسابًا ثابتًا. هذه القراءة التمهيدية لا تُغني عن التقييم الكامل أو اعتماد هيئة شرعية مؤهلة.",
    company: "اسم الشركة",
    sector: "القطاع الاقتصادي",
    activity: "وصف النشاط الرئيسي",
    financing: "الهيكل التمويلي والإيرادات",
    notes: "ملاحظات استثنائية (سياسات، عقود، بيئة عمل) — اختياري",
    gate: "بوابة الأهلية الملزمة",
    gateNote:
      "أجب عن كل بند. أي بند غير متحقق يوقف الحساب عند الصفر ويُظهر «توجد مؤشرات عدم توافق»، ولا تعوضه بقية المحاور، ولا يُستدعى الذكاء الاصطناعي.",
    evidence: "الأرقام المالية (اختياري)",
    evidenceNote:
      "حدود الفرز على نهج معيار أيوفي الشرعي رقم 21. تجاوز حدود الديون والودائع والدخل يُسقط الأهلية، وحد السيولة يقيّد التداول فقط. لا يُقيَّم الحد إذا لم يُدخل مقامه.",
    basis: "مقام نسبتي الديون والودائع",
    marketCap: "القيمة السوقية",
    cashAndReceivables: "النقد والذمم المدينة",
    remediationDeadline: "مهلة تصحيح (اختياري)",
    remediationHelp:
      "لمن تجاوز حدود الفرز دون إخفاق في بوابة النشاط: يبقى تحت التصحيح حتى هذا التاريخ، وبحد أقصى 12 شهرًا.",
    underRemediation: "تحت التصحيح حتى",
    tradingAtPar:
      "شرط تداول: غلبت النقود والديون على الموجودات، فلا يُتداول السهم إلا بالقيمة الاسمية. الحد (70%) مقترح ينتظر اعتماد الهيئة.",
    totalAssets: "إجمالي الأصول",
    interestBearingDebt: "الديون الربوية",
    interestBearingDeposits: "الودائع والاستثمارات الربوية",
    totalRevenue: "إجمالي الإيرادات",
    nonCompliantRevenue: "الدخل غير المباح المثبت",
    distributedReturn: "العائد الموزّع المستلم (أرباح أو توزيعات)",
    screens: "الفرز المالي الكمي",
    purification: "التطهير",
    ratio: "نسبة الدخل غير المباح",
    purificationAmount: "مبلغ التطهير الواجب إخراجه",
    purificationNote:
      "يُطهَّر العائد الموزّع بنسبة الدخل غير المباح إلى إجمالي الإيرادات، لا أصل رأس المال، على نهج معيار أيوفي الشرعي رقم 21. الحساب استرشادي ويعتمده المراجع الشرعي.",
    sectors: {
      primary: "أولي (استخراجي، زراعي، رعوي، تعدين)",
      secondary: "ثانوي (صناعي، تحويلي، بناء، تطوير عقاري)",
      services: "خدمي (مالي، تقني، تجاري، تعليمي، استشاري)",
    },
    submit: "قيّم الشركة",
    loading: "يجري التدقيق…",
    result: "نتيجة التقييم",
    score: "الدرجة المرجّحة",
    level: "مستوى الامتثال العددي",
    levelNote: "يصف الدرجة المرجّحة على المقياس السداسي، ولا يمثّل وحده حكمًا شرعيًا نهائيًا.",
    noLevel: "لا يُحسب مستوى عند التوقف في البوابة أو الفرز",
    verdict: "نتيجة الفحص الأولي",
    missing: "أكمل قبل التقييم:",
    unset: "لم تُحدَّد",
    verdictNote:
      "لا يحدد هذا النموذج نتيجة نهائية: يتطلب ذلك الجمع بين مستوى الامتثال ومرتبة المخاطر S1–S4 واعتماد المراجع.",
    rejectedNote:
      "بند غير متحقق في بوابة الأهلية أو حد فرز مالي متجاوز؛ تُعرض الأدلة على مراجع شرعي للبتّ فيها. وليس هذا حكمًا بالتحريم.",
    remediationVerdictNote:
      "حالة خاصة لتجاوز حدود الفرز المالي؛ ليست اعتمادًا نهائيًا ويُعاد الفرز عند انتهاء المهلة.",
    loadingNote: "تُراجع بيانات الأهلية والأرقام المالية ودرجات المحاور.",
    axes: "درجات المحاور المقترحة",
    justification: "التبرير الشرعي والمالي",
    plan: "خطة المعالجة والتطهير",
    scale: "الهيكل السداسي الموحد",
    ineligible: "لم تُحسب درجة المحاور",
    reference: "الرقم المرجعي للنتيجة",
    version: "نسخة المنهجية",
    advisory: "نتيجة استرشادية تتطلب مراجعة هيئة شرعية مؤهلة؛ ليست فتوى ولا اعتمادًا نهائيًا.",
    method: "طريقة تقدير المحاور",
    methodAi: "اقتراح بالذكاء الاصطناعي",
    methodManual: "إدخال يدوي من المراجع",
    manualNote:
      "يعمل هذا المسار دون الذكاء الاصطناعي: أدخل درجة كل محور وفق الأدلة، وتحسب المنصة الدرجة والمستوى والتطهير.",
    aiFallback: "يمكنك المتابعة بالإدخال اليدوي لدرجات المحاور.",
    downloadTxt: "تنزيل التقرير (نص)",
    sectorRules: "القواعد القطاعية المعتمدة من الخبراء",
    sectorRulesNote: "يُخصم أثر كل مخالفة آليًا من درجة المحور المعني قبل حساب الدرجة النهائية.",
    breach: "مخالفة:",
    met: "مستوفاة",
    print: "طباعة / PDF",
    axesNote: "الأوزان المعتمدة 25/25/20/15/10/5؛ الدرجة النهائية مجموع مرجّح محسوب آليًا.",
    outOf: "من 100",
  },
  en: {
    eyebrow: "Indicative Shariah audit tool",
    title: "The Six-Level Shariah Compliance Scale",
    intro:
      "Assess a company against the unified six levels (100 down to below 45) and the relevant primary, secondary, or services standards. The eligibility gate and financial screens apply deterministically first; AI then proposes the six axis scores, and the platform computes the weighted score, level, and purification with fixed rules. This preliminary reading does not replace the full assessment or approval by a qualified Shariah board.",
    company: "Company name",
    sector: "Economic sector",
    activity: "Main activity description",
    financing: "Financing structure and revenue",
    notes: "Exceptional notes (policies, contracts, work environment) — optional",
    gate: "Binding eligibility gate",
    gateNote:
      "Answer every item. Any item not met stops the calculation at zero and shows “Indicators of non-compliance found”; axis scores cannot offset it, and no AI call is made.",
    evidence: "Financial figures (optional)",
    evidenceNote:
      "Screen limits follow AAOIFI Shariah Standard No. 21. Exceeding the debt, deposit or income limit removes eligibility; the liquidity limit only restricts trading. A screen is not evaluated when its denominator is empty.",
    basis: "Denominator for the debt and deposit ratios",
    marketCap: "Market capitalization",
    cashAndReceivables: "Cash and receivables",
    remediationDeadline: "Remediation deadline (optional)",
    remediationHelp:
      "For a company that exceeds screen limits without failing the activity gate: it stays under remediation until this date, at most 12 months away.",
    underRemediation: "Under remediation until",
    tradingAtPar:
      "Trading condition: cash and debts dominate the assets, so the share may only trade at par value. The 70% limit is proposed and awaits board approval.",
    totalAssets: "Total assets",
    interestBearingDebt: "Interest-bearing debt",
    interestBearingDeposits: "Interest-bearing deposits and investments",
    totalRevenue: "Total revenue",
    nonCompliantRevenue: "Verified non-permissible income",
    distributedReturn: "Distributed return received (profits or dividends)",
    screens: "Quantitative financial screens",
    purification: "Purification",
    ratio: "Non-permissible income ratio",
    purificationAmount: "Amount to purify",
    purificationNote:
      "The distributed return is purified by the ratio of non-permissible income to total revenue, not the invested capital, following AAOIFI Shariah Standard No. 21. The figure is indicative and must be confirmed by the Shariah reviewer.",
    sectors: {
      primary: "Primary (extractive, agriculture, livestock, mining)",
      secondary: "Secondary (manufacturing, processing, construction, real estate)",
      services: "Services (financial, tech, commercial, education, consulting)",
    },
    submit: "Assess the company",
    loading: "Auditing…",
    result: "Assessment result",
    score: "Weighted score",
    level: "Numerical compliance level",
    levelNote:
      "Describes the weighted score on the six-level scale; it is not, on its own, a final Shariah verdict.",
    noLevel: "No level is computed when the gate or a screen stops the assessment",
    verdict: "Preliminary screening outcome",
    missing: "Complete before assessing:",
    unset: "Not set",
    verdictNote:
      "This form does not reach a final outcome: that combines the compliance level with risk tier S1–S4 and reviewer approval.",
    rejectedNote:
      "An eligibility gate item is not met or a financial screen is exceeded; a Shariah reviewer must examine the evidence. This is not a ruling of prohibition.",
    remediationVerdictNote:
      "A special status for exceeded financial screens, not final approval. Re-screening is required when the deadline expires.",
    loadingNote: "Reviewing eligibility data, financial figures, and axis scores.",
    axes: "Proposed axis scores",
    justification: "Shariah and financial justification",
    plan: "Remediation and purification plan",
    scale: "Unified six-level structure",
    ineligible: "Axis scores were not computed",
    reference: "Result reference",
    version: "Methodology version",
    advisory:
      "An indicative result requiring review by a qualified Shariah board; neither a fatwa nor a final accreditation.",
    method: "Axis scoring method",
    methodAi: "AI suggestion",
    methodManual: "Manual reviewer entry",
    manualNote:
      "This path works without AI: enter each axis score from the evidence, and the platform computes the score, level, and purification.",
    aiFallback: "You can continue with manual axis entry.",
    downloadTxt: "Download report (text)",
    sectorRules: "Expert-approved sector rules",
    sectorRulesNote:
      "Each breach is deducted automatically from its axis before the final score is computed.",
    breach: "Breach:",
    met: "Met",
    print: "Print / PDF",
    axesNote: "Approved weights 25/25/20/15/10/5; the final score is a computed weighted sum.",
    outOf: "out of 100",
  },
} as const;

type Sector = keyof (typeof l10n)["ar"]["sectors"];
type SixResult = Awaited<ReturnType<typeof evaluateCompanySixScale>>;
const figureKeys = [
  "marketCap",
  "totalAssets",
  "cashAndReceivables",
  "interestBearingDebt",
  "interestBearingDeposits",
  "totalRevenue",
  "nonCompliantRevenue",
] as const;

function levelTone(score: number, ineligible: boolean): string {
  if (ineligible) return "border-destructive/40 bg-destructive/10 text-destructive";
  const idx = complianceLevels.findIndex((level) => level.id === complianceLevelForScore(score).id);
  if (idx <= 1) return "border-brand-emerald/40 bg-brand-emerald/10 text-brand-emerald";
  if (idx <= 3) return "border-brand-gold/50 bg-brand-gold/10 text-brand-gold";
  return "border-destructive/40 bg-destructive/10 text-destructive";
}

function parseAmount(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export function SixScalePage({ lang }: { lang: Lang }) {
  const t = l10n[lang];
  const evaluate = useServerFn(evaluateCompanySixScale);
  const [companyName, setCompanyName] = useState("");
  const [sector, setSector] = useState<Sector>("services");
  const [activity, setActivity] = useState("");
  const [financing, setFinancing] = useState("");
  const [notes, setNotes] = useState("");
  const [gate, setGate] = useState<GateState>({});
  const [figures, setFigures] = useState<FinancialFigures>({});
  const [basis, setBasis] = useState<ScreenBasis>(defaultScreenBasis);
  const [remediationDeadline, setRemediationDeadline] = useState("");
  const [distributedReturn, setDistributedReturn] = useState<number | undefined>(undefined);
  const [method, setMethod] = useState<"ai" | "manual">("ai");
  const [axisScores, setAxisScores] = useState<AxisScores>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SixResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!result) return;
    resultRef.current?.focus({ preventScroll: true });
    resultRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  }, [result]);

  const outcome =
    screeningOutcomes[result?.ineligible ? "non_compliance_indicators" : "specialist_review"][lang];
  const verdictNote = result?.ineligible
    ? t.rejectedNote
    : result?.remediation
      ? t.remediationVerdictNote
      : t.verdictNote;

  // مرتبة المخاطر خارج هذا النموذج، فتُمرَّر قيمة ثابتة لفحص البوابة والمحاور وحدهما.
  const missing = missingInputs(axisScores, gate, "S1");
  const missingLabels = [
    ...missing.gates.map((check) => check[lang]),
    ...(method === "manual" ? missing.axes.map((axis) => axis[lang]) : []),
  ];

  const submit = async () => {
    if (missingLabels.length > 0) {
      setResult(null);
      setError(
        `${screeningOutcomes.insufficient[lang]}. ${t.missing} ${missingLabels.join(lang === "ar" ? "، " : ", ")}`,
      );
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const out = await evaluate({
        data: {
          companyName,
          sector,
          activity,
          financing,
          notes: notes || undefined,
          lang,
          gate: gate as Record<(typeof gateChecks)[number]["id"], boolean>,
          figures,
          basis,
          remediationDeadline: remediationDeadline || null,
          distributedReturn: distributedReturn ?? 0,
          method,
          axisScores:
            method === "manual"
              ? (axisScores as Record<(typeof axes)[number]["id"], number>)
              : undefined,
        },
      });
      setResult(out);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(method === "ai" ? `${message} ${t.aiFallback}` : message);
    } finally {
      setBusy(false);
    }
  };

  const downloadReport = () => {
    if (!result) return;
    const lines = [
      `${t.title} — SSESBA`,
      `${t.company}: ${companyName}`,
      `${t.sector}: ${t.sectors[sector]}`,
      `${t.score}: ${result.score} / 100`,
      `${t.level}: ${result.ineligible ? t.noLevel : result.level}`,
      t.levelNote,
      `${t.verdict}: ${outcome}`,
      verdictNote,
      ...(result.ineligible ? [t.ineligible] : []),
      ...(result.referenceCode ? [`${t.reference}: ${result.referenceCode}`] : []),
      `${t.version}: ${methodologyVersion}`,
      ...(result.axisScores
        ? [
            "",
            `${t.axes}:`,
            ...axes.map(
              (axis) => `- ${axis[lang]} (${axis.weight}%): ${result.axisScores?.[axis.id] ?? "—"}`,
            ),
          ]
        : []),
      "",
      `${t.screens}:`,
      ...result.screens.map(
        (item) =>
          `- ${screenLabel(item.screen, result.basis, lang)} (≤ ${item.screen.max}%): ${item.ratio === null ? "—" : `${item.ratio}%`}`,
      ),
      ...(result.tradingAtParOnly ? [t.tradingAtPar] : []),
      ...(result.remediation ? [`${t.underRemediation} ${result.remediation.deadline}`] : []),
      "",
      `${t.purification}:`,
      `- ${t.ratio}: ${result.purification.ratio}%`,
      `- ${t.purificationAmount}: ${result.purification.purificationAmount.toLocaleString(lang)}`,
      "",
      ...(result.appliedRules.length > 0
        ? [
            `${t.sectorRules}:`,
            ...result.appliedRules.map(
              (rule) =>
                `- ${rule.code} ${rule.title}: ${rule.breached ? `${t.breach} −${rule.deduction}` : t.met}`,
            ),
            "",
          ]
        : []),
      `${t.justification}:`,
      ...result.justification.map((line) => `- ${line}`),
      ...(result.plan.length > 0
        ? ["", `${t.plan}:`, ...result.plan.map((line) => `- ${line}`)]
        : []),
      "",
      t.advisory,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ssesba-six-scale-${result.referenceCode ?? (companyName.trim().replace(/\s+/g, "-") || "report")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const field =
    "w-full rounded-md border border-border bg-background px-3 py-2 text-sm shadow-sm focus:border-brand-gold focus:outline-none";
  const label = "mb-1 block text-sm font-semibold text-brand-navy";

  return (
    <SiteShell lang={lang} eyebrow={t.eyebrow} title={t.title}>
      <section className="mx-auto max-w-7xl px-5 py-10">
        <p className="max-w-3xl text-sm leading-7 text-muted-foreground">{t.intro}</p>
        <div className="mt-6 grid gap-2 sm:grid-cols-3 lg:grid-cols-6" aria-label={t.scale}>
          {complianceLevels.map((level, index) => (
            <div
              key={level.id}
              className="border-s-4 border-brand-gold bg-card px-3 py-3 shadow-sm"
            >
              <span className="text-xs text-muted-foreground">{index + 1}</span>
              <strong className="mt-1 block text-sm text-brand-navy">{level[lang]}</strong>
              <span className="font-mono text-xs text-muted-foreground">
                {level.min === 0 ? "<45" : `${level.min}–${level.max}`}
              </span>
            </div>
          ))}
        </div>

        <div
          className={`mt-8 grid items-start gap-6 ${result ? "lg:grid-cols-2" : "mx-auto max-w-4xl"}`}
        >
          <form
            className="grid gap-4 rounded-lg border border-brand-gold/30 bg-card p-6 shadow-sm"
            onSubmit={(e) => {
              e.preventDefault();
              if (!busy) void submit();
            }}
          >
            <div>
              <label className={label} htmlFor="six-company">
                {t.company}
              </label>
              <input
                id="six-company"
                className={field}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                minLength={2}
                maxLength={160}
              />
            </div>
            <div>
              <label className={label} htmlFor="six-sector">
                {t.sector}
              </label>
              <select
                id="six-sector"
                className={field}
                value={sector}
                onChange={(e) => setSector(e.target.value as Sector)}
              >
                {(Object.keys(t.sectors) as Sector[]).map((key) => (
                  <option key={key} value={key}>
                    {t.sectors[key]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="six-activity">
                {t.activity}
              </label>
              <textarea
                id="six-activity"
                className={field}
                rows={3}
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                required
                minLength={10}
                maxLength={3000}
              />
            </div>
            <div>
              <label className={label} htmlFor="six-financing">
                {t.financing}
              </label>
              <textarea
                id="six-financing"
                className={field}
                rows={3}
                value={financing}
                onChange={(e) => setFinancing(e.target.value)}
                required
                minLength={5}
                maxLength={3000}
              />
            </div>
            <div>
              <label className={label} htmlFor="six-notes">
                {t.notes}
              </label>
              <textarea
                id="six-notes"
                className={field}
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={3000}
              />
            </div>
            <fieldset className="rounded-md border p-4">
              <legend className="px-2 text-sm font-semibold text-brand-navy">{t.gate}</legend>
              <p className="mb-3 text-xs leading-5 text-muted-foreground">{t.gateNote}</p>
              <GateQuestions lang={lang} gate={gate} onChange={setGate} idPrefix="six-gate" />
            </fieldset>
            <fieldset className="grid gap-4 rounded-md border p-4 md:grid-cols-2">
              <legend className="px-2 text-sm font-semibold text-brand-navy">{t.evidence}</legend>
              <p className="text-xs leading-5 text-muted-foreground md:col-span-2">
                {t.evidenceNote}
              </p>
              <div className="md:col-span-2">
                <label className={label} htmlFor="six-basis">
                  {t.basis}
                </label>
                <select
                  id="six-basis"
                  className={field}
                  value={basis}
                  onChange={(e) => setBasis(e.target.value as ScreenBasis)}
                >
                  {screenBases.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item[lang]}
                    </option>
                  ))}
                </select>
              </div>
              {figureKeys.map((key) => (
                <div key={key}>
                  <label className={label} htmlFor={`six-${key}`}>
                    {t[key]}
                  </label>
                  <input
                    id={`six-${key}`}
                    className={field}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={figures[key] ?? ""}
                    onChange={(e) => setFigures({ ...figures, [key]: parseAmount(e.target.value) })}
                  />
                </div>
              ))}
              <div>
                <label className={label} htmlFor="six-distributed">
                  {t.distributedReturn}
                </label>
                <input
                  id="six-distributed"
                  className={field}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={distributedReturn ?? ""}
                  onChange={(e) => setDistributedReturn(parseAmount(e.target.value))}
                />
              </div>
              <div>
                <label className={label} htmlFor="six-remediation">
                  {t.remediationDeadline}
                </label>
                <input
                  id="six-remediation"
                  className={field}
                  type="date"
                  value={remediationDeadline}
                  onChange={(e) => setRemediationDeadline(e.target.value)}
                  aria-describedby="six-remediation-help"
                />
                <p id="six-remediation-help" className="mt-1 text-xs text-muted-foreground">
                  {t.remediationHelp}
                </p>
              </div>
            </fieldset>
            <fieldset className="rounded-md border p-4">
              <legend className="px-2 text-sm font-semibold text-brand-navy">{t.method}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {(["ai", "manual"] as const).map((value) => (
                  <label
                    key={value}
                    className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 text-sm ${method === value ? "border-brand-gold bg-brand-parchment font-semibold text-brand-navy" : ""}`}
                  >
                    <input
                      type="radio"
                      name="six-method"
                      value={value}
                      checked={method === value}
                      onChange={() => setMethod(value)}
                    />
                    {value === "ai" ? t.methodAi : t.methodManual}
                  </label>
                ))}
              </div>
              {method === "manual" && (
                <div className="mt-4 grid gap-4">
                  <p className="text-xs leading-5 text-muted-foreground">{t.manualNote}</p>
                  {axes.map((axis) => (
                    <div key={axis.id}>
                      <div className="mb-2 flex items-baseline justify-between text-sm">
                        <span id={`six-axis-${axis.id}`} className="font-semibold">
                          {axis[lang]} · {axis.weight}%
                        </span>
                        <output className="font-mono font-bold">
                          {axisScores[axis.id] ?? "—"}
                        </output>
                      </div>
                      <Slider
                        aria-labelledby={`six-axis-${axis.id}`}
                        aria-valuetext={
                          axisScores[axis.id] == null ? t.unset : `${axisScores[axis.id]} / 100`
                        }
                        value={[axisScores[axis.id] ?? 0]}
                        max={100}
                        step={1}
                        onValueChange={(v) =>
                          setAxisScores({ ...axisScores, [axis.id]: v[0] ?? 0 })
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </fieldset>
            <Button
              type="submit"
              disabled={busy}
              className="bg-brand-navy text-primary-foreground hover:bg-brand-navy/90"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Scale className="size-4" />}
              {busy ? t.loading : t.submit}
            </Button>
            {error && (
              <p
                role="alert"
                className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </p>
            )}
            {busy && (
              <div
                role="status"
                className="flex items-center gap-3 border-s-2 border-brand-gold px-4 py-2 text-sm text-muted-foreground"
              >
                <Loader2
                  className="size-5 shrink-0 animate-spin motion-reduce:animate-none text-brand-gold"
                  aria-hidden="true"
                />
                <div>
                  <strong className="block text-brand-navy">{t.loading}</strong>
                  {t.loadingNote}
                </div>
              </div>
            )}
          </form>

          {result && (
            <div
              ref={resultRef}
              tabIndex={-1}
              aria-label={t.result}
              className="scroll-mt-32 focus:outline-none"
            >
              <div className="grid gap-4">
                <div
                  className={`rounded-lg border-2 p-6 ${levelTone(result.score, result.ineligible)}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide opacity-80">
                        {t.result}
                      </div>
                      <h2 className="mt-2 text-xl font-bold text-brand-navy">{companyName}</h2>
                      <div className="mt-3 text-sm">
                        {t.score}:{" "}
                        <b dir="ltr" className="inline-block">
                          {result.score} / 100
                        </b>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 print:hidden">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={downloadReport}
                        className="min-h-11 border-current bg-transparent"
                      >
                        <Download className="size-4" />
                        {t.downloadTxt}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => window.print()}
                        className="min-h-11 border-current bg-transparent"
                      >
                        <Printer className="size-4" />
                        {t.print}
                      </Button>
                    </div>
                  </div>
                  <div className="mt-5 border-t border-current/20 pt-4">
                    <h3 className="text-sm font-semibold">{t.level}</h3>
                    <p className="mt-1 text-2xl font-bold leading-snug">
                      {result.ineligible ? t.noLevel : result.level}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-foreground">
                      {result.ineligible ? result.level : t.levelNote}
                    </p>
                  </div>
                  {result.ineligible && (
                    <div className="mt-2 text-xs opacity-80">{t.ineligible}</div>
                  )}
                  {result.remediation && (
                    <div className="mt-2 text-sm font-semibold">
                      {t.underRemediation} {result.remediation.deadline}
                    </div>
                  )}
                  {result.referenceCode && (
                    <div className="mt-3 text-xs">
                      {t.reference}: <b className="font-mono text-sm">{result.referenceCode}</b> ·{" "}
                      {t.version} {methodologyVersion}
                    </div>
                  )}
                </div>
                <section
                  className={`border-s-4 p-5 ${result.ineligible ? "border-destructive bg-destructive/10" : "border-brand-gold bg-brand-parchment"}`}
                  aria-label={t.verdict}
                >
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-brand-navy">
                    <ShieldAlert className="size-5 shrink-0" aria-hidden="true" />
                    {t.verdict}
                  </h3>
                  <p className="mt-2 text-xl font-bold leading-snug text-brand-navy">{outcome}</p>
                  <p className="mt-2 text-sm leading-7 text-foreground">{verdictNote}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{t.advisory}</p>
                </section>
                {result.axisScores && (
                  <div className="rounded-lg border border-border bg-card p-5">
                    <h2 className="text-sm font-semibold text-brand-navy">{t.axes}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">{t.axesNote}</p>
                    <ul className="mt-4 grid gap-3">
                      {axes.map((axis) => {
                        const value = result.axisScores?.[axis.id];
                        const pct =
                          typeof value === "number" ? Math.max(0, Math.min(100, value)) : 0;
                        return (
                          <li key={axis.id}>
                            <div className="flex items-baseline justify-between gap-2 text-sm">
                              <span className="font-medium text-brand-navy">
                                {axis[lang]}{" "}
                                <span className="text-xs text-muted-foreground">
                                  ({axis.weight}%)
                                </span>
                              </span>
                              <span dir="ltr" className="font-mono font-bold text-brand-navy">
                                {value ?? "—"}
                                <span className="text-xs font-normal text-muted-foreground">
                                  {" "}
                                  / 100
                                </span>
                              </span>
                            </div>
                            <div
                              className="mt-1 h-2 overflow-hidden rounded-full bg-muted"
                              role="img"
                              aria-label={`${axis[lang]}: ${value ?? "—"} ${t.outOf}`}
                            >
                              <div
                                className={`h-full rounded-full ${pct >= 85 ? "bg-brand-emerald" : pct >= 60 ? "bg-brand-gold" : "bg-destructive"}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                {result.appliedRules.length > 0 && (
                  <div className="rounded-lg border border-border bg-card p-5">
                    <h2 className="text-sm font-semibold text-brand-navy">{t.sectorRules}</h2>
                    <ul className="mt-3 grid gap-2 text-sm">
                      {result.appliedRules.map((rule) => (
                        <li
                          key={rule.code}
                          className="flex items-start justify-between gap-3 border-b pb-2 last:border-0"
                        >
                          <span>
                            <span className="font-mono text-xs text-muted-foreground">
                              {rule.code}
                            </span>{" "}
                            {rule.title}
                          </span>
                          <span
                            className={
                              rule.breached
                                ? "font-semibold text-destructive"
                                : "text-brand-emerald"
                            }
                          >
                            {rule.breached ? `${t.breach} −${rule.deduction}` : t.met}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs text-muted-foreground">{t.sectorRulesNote}</p>
                  </div>
                )}
                <div className="rounded-lg border border-border bg-card p-5">
                  <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand-navy">
                    <ShieldAlert className="size-4 text-brand-gold" />
                    {t.justification}
                  </h2>
                  <ul className="list-disc space-y-1 ps-5 text-sm leading-7">
                    {result.justification.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-border bg-card p-5">
                  <h2 className="text-sm font-semibold text-brand-navy">{t.screens}</h2>
                  <ul className="mt-3 grid gap-2 text-sm">
                    {result.screens.map((item) => (
                      <li
                        key={item.screen.id}
                        className={`flex justify-between gap-3 rounded-md border px-3 py-2 ${item.passed === false ? (item.screen.kind === "trading" ? "border-brand-gold/60 bg-brand-parchment text-brand-navy" : "border-destructive/50 bg-destructive/10 text-destructive") : ""}`}
                      >
                        <span>
                          {screenLabel(item.screen, result.basis, lang)} (≤ {item.screen.max}%)
                        </span>
                        <span className="font-mono">
                          {item.ratio === null ? "—" : `${item.ratio}%`}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {result.tradingAtParOnly && (
                    <p className="mt-3 rounded-md border border-brand-gold/60 bg-brand-parchment p-3 text-sm text-brand-navy">
                      {t.tradingAtPar}
                    </p>
                  )}
                  <h2 className="mt-5 text-sm font-semibold text-brand-navy">{t.purification}</h2>
                  <dl className="mt-3 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <dt className="text-muted-foreground">{t.ratio}</dt>
                      <dd className="mt-1 font-mono font-bold">{result.purification.ratio}%</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">{t.purificationAmount}</dt>
                      <dd className="mt-1 font-mono font-bold">
                        {result.purification.purificationAmount.toLocaleString(lang)}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs text-muted-foreground">{t.purificationNote}</p>
                </div>
                {result.plan.length > 0 && (
                  <div className="rounded-lg border border-brand-gold/40 bg-card p-5">
                    <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand-navy">
                      <Wrench className="size-4 text-brand-gold" />
                      {t.plan}
                    </h2>
                    <ul className="list-disc space-y-1 ps-5 text-sm leading-7">
                      {result.plan.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="text-xs leading-6 text-muted-foreground">{t.advisory}</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
