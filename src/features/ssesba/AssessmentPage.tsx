import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Landmark,
  Save,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { GateQuestions } from "./GateQuestions";
import { SiteShell } from "./SiteShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  axes,
  brand,
  calculateAssessment,
  complianceLevels,
  copy,
  defaultScreenBasis,
  financialScreens,
  gateChecks,
  ineligibleLabels,
  methodologyVersion,
  riskTiers,
  screenBases,
  screenLabel,
  specialStates,
  structuralFailureThreshold,
  type AssessmentMode,
  type FinancialFigures,
  type GateState,
  type Lang,
  type RiskTier,
  type ScreenBasis,
  type SpecialStateId,
  screeningOutcomes,
  type AxisScores,
} from "@/lib/ssesba-data";
import {
  getAssessmentExamples,
  saveAssessmentResult,
  suggestAxisScores,
} from "@/lib/ssesba.functions";

type Example = Awaited<ReturnType<typeof getAssessmentExamples>>[number];

const labels = {
  ar: {
    title: "تقييم نماذج قطاعية واقعية",
    modeLabel: "مسار التقييم",
    eyebrow: "تطبيق واقعي تفاعلي",
    desc: "أجب عن بنود بوابة الأهلية وأدخل درجات المحاور ومستوى المخاطر وفق الأدلة المتاحة، أو اختر نموذج قطاع جاهزًا مثالًا. لا تظهر نتيجة قبل اكتمال المدخلات الإلزامية.",
    model: "نموذج القطاع",
    blank: "تقييم جديد فارغ",
    gate: "بوابة الأهلية",
    gateNote: "اختبارات ملزمة مستقلة؛ تخلّف أي اختبار يُسقط الأهلية ولا تعوّضه درجات المحاور.",
    gateFailed: "بنود غير متحققة في بوابة الأهلية:",
    risk: "مستوى المخاطر الشرعية",
    riskNote: "يحدده المراجع المختص؛ لا يستنتجه النظام آليًا.",
    result: "النتيجة المركبة",
    expert: "خبير",
    self: "ذاتي",
    ai_review: "اقتراح AI",
    analyze: "اقتراح الدرجات",
    evidence: "وصف النشاط والأدلة",
    full: "متوافق كليًا",
    compliant: "متوافق",
    conditional: "متوافق بشروط",
    remediation: "يحتاج معالجة",
    non_compliant: "غير متوافق",
    level: "مستوى الامتثال السداسي",
    band: "النطاق التشغيلي",
    verdictLabel: "نتيجة الفحص الأولي بعد المخاطر",
    missing: "لإظهار النتيجة أكمل:",
    unset: "لم تُحدَّد",
    notComputed: "لا يُحسب عند التوقف في البوابة أو الفرز",
    screensUnset: "حدود لم تُقيَّم لغياب أرقامها، ولا تشملها هذه النتيجة:",
    exampleNote: "درجات مثال توضيحي لا تخص نشاطك.",
    saveIncomplete: "يُتاح الحفظ بعد اكتمال جميع المدخلات الإلزامية.",
    weight: "الوزن",
    structural: "إخفاق بنيوي: الدرجة أقل من 45.",
    flagged:
      "محاور دون 45 تستوجب مراجعة الأدلة (تنبيه فقط؛ لا يوجد حدٌّ أدنى معتمد لكل محور في هذه النسخة):",
    screens: "الفرز المالي الكمي (اختياري)",
    screensNote:
      "حدود على نهج معيار أيوفي الشرعي رقم 21. تجاوز حدود الديون والودائع والدخل يُسقط الأهلية كبقية اختبارات البوابة، أما حد السيولة فيقيّد التداول ولا يُسقط الأهلية. لا يُقيَّم الحد إذا لم يُدخل مقامه.",
    basis: "مقام نسبتي الديون والودائع",
    basisNote: "يُسجَّل المقام المختار مع النتيجة. تعتمد الهيئة الشرعية المقام المطبّق.",
    marketCap: "القيمة السوقية",
    cashAndReceivables: "النقد والذمم المدينة",
    tradingAtPar:
      "شرط تداول: غلبت النقود والديون على الموجودات، فلا يُتداول السهم إلا بالقيمة الاسمية وفق أحكام الصرف وبيع الدين. الحد (70%) مقترح ينتظر اعتماد الهيئة.",
    remediationDeadline: "تاريخ انتهاء مهلة التصحيح",
    remediationInvalid:
      "لا أثر لمهلة التصحيح هنا: تُتاح فقط عند تجاوز حدود الفرز المالي دون إخفاق في بوابة النشاط، وبتاريخ مستقبلي لا يتجاوز المهلة القصوى.",
    totalAssets: "إجمالي الأصول",
    interestBearingDebt: "الديون الربوية",
    interestBearingDeposits: "الودائع والاستثمارات الربوية",
    totalRevenue: "إجمالي الإيرادات",
    nonCompliantRevenue: "الدخل غير المباح",
    screenFailed: "تجاوز حد الفرز المالي:",
    special: "حالة خاصة",
    specialNone: "لا توجد — تقييم بالدرجات",
    save: "حفظ النتيجة برقم مرجعي",
    saving: "جارٍ الحفظ…",
    saved: "رقم النتيجة المرجعي",
    savedNote: "احتفظ بهذا الرقم للمراجعة أو الاعتراض. نسخة المنهجية:",
    how: "كيف تُقرأ النتيجة: تُطبَّق بوابة الأهلية أولًا، ثم يُحسب متوسط المحاور الستة المرجّح، فتحدد الدرجة أحد مستويات الامتثال الستة. بعد ذلك يُدمج نطاق المستوى مع مخاطر S1–S4 لإظهار نتيجة الفحص الأولي، والحكم الشرعي والاعتماد للهيئة المختصة وحدها.",
  },
  en: {
    title: "Real sector model assessments",
    modeLabel: "Assessment path",
    eyebrow: "Interactive real-world application",
    desc: "Answer the eligibility gate and enter the axis scores and risk tier from the available evidence, or pick a ready sector model as an example. No result appears until the mandatory inputs are complete.",
    model: "Sector model",
    blank: "New blank assessment",
    gate: "Eligibility gate",
    gateNote:
      "Independent binding tests; failing any one removes eligibility and cannot be offset by axis scores.",
    gateFailed: "Eligibility gate items not met:",
    risk: "Shariah risk tier",
    riskNote: "Selected by a qualified reviewer; the system does not infer it automatically.",
    result: "Combined result",
    expert: "Expert",
    self: "Self",
    ai_review: "AI suggestion",
    analyze: "Suggest scores",
    evidence: "Activity and evidence description",
    full: "Full compliance",
    compliant: "Compliant",
    conditional: "Conditionally compliant",
    remediation: "Needs remediation",
    non_compliant: "Non-compliant",
    level: "Six-level compliance level",
    band: "Operational band",
    verdictLabel: "Preliminary screening outcome after risk",
    missing: "To see a result, complete:",
    unset: "Not set",
    notComputed: "Not computed when the gate or a screen stops the assessment",
    screensUnset:
      "Limits not evaluated because figures are missing; this outcome does not cover them:",
    exampleNote: "Illustrative example scores; they do not describe your activity.",
    saveIncomplete: "Saving is available once all mandatory inputs are complete.",
    weight: "Weight",
    structural: "Structural failure: score below 45.",
    flagged:
      "Axes below 45 require evidence review (advisory only; this version defines no approved per-axis floor):",
    screens: "Quantitative financial screens (optional)",
    screensNote:
      "Limits follow AAOIFI Shariah Standard No. 21. Exceeding the debt, deposit or income limit removes eligibility like the other gate tests; the liquidity limit restricts trading without removing eligibility. A screen is not evaluated when its denominator is empty.",
    basis: "Denominator for the debt and deposit ratios",
    basisNote:
      "The chosen denominator is recorded with the result. The Shariah board approves which one applies.",
    marketCap: "Market capitalization",
    cashAndReceivables: "Cash and receivables",
    tradingAtPar:
      "Trading condition: cash and debts dominate the assets, so the share may only trade at par value under the rules of currency exchange and debt sale. The 70% limit is proposed and awaits board approval.",
    remediationDeadline: "Remediation deadline",
    remediationInvalid:
      "The remediation period has no effect here: it applies only when financial screen limits are exceeded without an activity-gate failure, with a future date within the maximum period.",
    totalAssets: "Total assets",
    interestBearingDebt: "Interest-bearing debt",
    interestBearingDeposits: "Interest-bearing deposits and investments",
    totalRevenue: "Total revenue",
    nonCompliantRevenue: "Non-permissible income",
    screenFailed: "Financial screen exceeded:",
    special: "Special state",
    specialNone: "None — score-based assessment",
    save: "Save result with a reference",
    saving: "Saving…",
    saved: "Result reference",
    savedNote: "Keep this number for review or objection. Methodology version:",
    how: "Reading the result: the eligibility gate applies first, then the six weighted axes produce a score and one of six compliance levels. Its operational band is then combined with S1–S4 risk to show a preliminary screening outcome. Rulings and approval belong to a qualified Shariah board alone.",
  },
} as const;

function scoreTone(score: number) {
  if (score >= 85) return "bg-brand-emerald-soft text-brand-emerald";
  if (score >= 75) return "bg-brand-parchment text-brand-navy";
  if (score >= structuralFailureThreshold) return "bg-brand-gold/20 text-brand-navy";
  return "bg-destructive/10 text-destructive";
}

export function AssessmentPage({ lang }: { lang: Lang }) {
  const t = labels[lang];
  const [mode, setMode] = useState<AssessmentMode>("expert");
  const [gate, setGate] = useState<GateState>({});
  const [risk, setRisk] = useState<RiskTier | null>(null);
  const [scores, setScores] = useState<AxisScores>({});
  const [description, setDescription] = useState("");
  const [aiNote, setAiNote] = useState("");
  const [figures, setFigures] = useState<FinancialFigures>({});
  const [specialState, setSpecialState] = useState<SpecialStateId | null>(null);
  const [basis, setBasis] = useState<ScreenBasis>(defaultScreenBasis);
  const [remediationDeadline, setRemediationDeadline] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedRef, setSavedRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [examples, setExamples] = useState<Example[]>([]);
  const [exampleId, setExampleId] = useState("");
  const suggest = useServerFn(suggestAxisScores);
  const save = useServerFn(saveAssessmentResult);
  const loadExamples = useServerFn(getAssessmentExamples);
  const result = useMemo(
    () =>
      calculateAssessment(scores, gate, risk, {
        figures,
        basis,
        specialState,
        remediationDeadline: specialState === "under_remediation" ? remediationDeadline : null,
      }),
    [scores, gate, risk, figures, basis, specialState, remediationDeadline],
  );
  // أي تعديل في المدخلات يُبطل الرقم المرجعي السابق حتى لا يُنسب إلى نتيجة مختلفة.
  useEffect(() => {
    setSavedRef("");
  }, [scores, gate, risk, figures, basis, specialState, remediationDeadline]);
  const failed = result.failedGates;
  const missingLabels = [
    ...(result.missing.gates.length > 0 ? [t.gate] : []),
    ...result.missing.axes.map((axis) => axis[lang]),
    ...(result.missing.risk ? [t.risk] : []),
  ];
  const complete = missingLabels.length === 0;
  const unevaluated = result.screens.filter(
    (item) => item.screen.kind === "gate" && item.passed === null,
  );
  const current = examples.find((e) => e.id === exampleId);

  function applyExample(example: Example) {
    setExampleId(example.id);
    setGate((example.gate_state ?? {}) as GateState);
    setScores((example.scores ?? {}) as AxisScores);
    setRisk((example.risk_tier as RiskTier | null) ?? null);
    clearFinancials();
    setDescription(lang === "ar" ? example.description_ar : example.description_en);
    setAiNote("");
  }

  function clearFinancials() {
    setFigures({});
    setSpecialState(null);
    setRemediationDeadline("");
  }

  function startBlank() {
    setExampleId("");
    setGate({});
    setScores({});
    setRisk(null);
    clearFinancials();
    setDescription("");
    setAiNote("");
  }

  // تُحمَّل قائمة النماذج فقط؛ لا يُطبَّق أي نموذج حتى يختاره المستخدم.
  useEffect(() => {
    let active = true;
    loadExamples()
      .then((rows) => {
        if (!active || rows.length === 0) return;
        setExamples(rows);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load sector models"));
    return () => {
      active = false;
    };
  }, [loadExamples]);

  async function runAI() {
    setBusy(true);
    setError("");
    try {
      const r = await suggest({
        data: {
          description,
          lang,
          sector: current ? (lang === "ar" ? current.title_ar : current.title_en) : undefined,
        },
      });
      setScores(Object.fromEntries(axes.map((a, i) => [a.id, r.scores[i] ?? null])));
      setAiNote(r.note);
    } catch (e) {
      setError(e instanceof Error ? e.message : "AI request failed");
    } finally {
      setBusy(false);
    }
  }

  async function saveResult() {
    setSaving(true);
    setError("");
    try {
      if (!complete || risk === null) return;
      const r = await save({
        data: {
          scores: scores as Record<(typeof axes)[number]["id"], number>,
          gate: gate as Record<(typeof gateChecks)[number]["id"], boolean>,
          risk,
          specialState,
          figures,
          basis,
          remediationDeadline:
            specialState === "under_remediation" && remediationDeadline
              ? remediationDeadline
              : null,
          mode,
          exampleId: exampleId || undefined,
        },
      });
      setSavedRef(r.referenceCode);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function setFigure(key: keyof FinancialFigures, value: string) {
    const parsed = Number.parseFloat(value);
    setFigures({ ...figures, [key]: Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined });
  }

  const bandLabel = result.ineligible ? t.notComputed : result.band ? t[result.band] : "—";
  const outcome = screeningOutcomes[result.outcome][lang];
  const adverse = result.outcome === "non_compliance_indicators";
  const positive = result.outcome === "compliant" || result.outcome === "conditional";

  return (
    <SiteShell lang={lang} eyebrow={t.eyebrow} title={t.title}>
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8 flex flex-col justify-between gap-5 border-b pb-8 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <div className="mb-3 flex items-center gap-2 text-brand-gold">
              <Building2 />
              <span className="font-semibold">
                {current
                  ? `${lang === "ar" ? current.activity_ar : current.activity_en} · ${current.isic_code}`
                  : t.blank}
              </span>
            </div>
            <div className="mb-4 max-w-sm">
              <Label htmlFor="assessment-model">{t.model}</Label>
              <Select
                value={exampleId || "blank"}
                onValueChange={(v) => {
                  if (v === "blank") return startBlank();
                  const e = examples.find((x) => x.id === v);
                  if (e) applyExample(e);
                }}
              >
                <SelectTrigger id="assessment-model" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blank">{t.blank}</SelectItem>
                  {examples.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {lang === "ar" ? e.title_ar : e.title_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="leading-7 text-muted-foreground">
              {current ? (lang === "ar" ? current.description_ar : current.description_en) : t.desc}
            </p>
            {current && <p className="mt-2 text-sm font-medium text-brand-navy">{t.exampleNote}</p>}
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {brand[lang].short} — {brand[lang].full}
            </p>
          </div>
          <ToggleGroup
            type="single"
            variant="outline"
            aria-label={t.modeLabel}
            value={mode}
            onValueChange={(v) => v && setMode(v as AssessmentMode)}
            className="h-11"
          >
            <ToggleGroupItem value="expert" className="h-11 px-4">
              {t.expert}
            </ToggleGroupItem>
            <ToggleGroupItem value="self" className="h-11 px-4">
              {t.self}
            </ToggleGroupItem>
            <ToggleGroupItem value="ai_review" className="h-11 px-4">
              {t.ai_review}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.25fr_.75fr]">
          <section className="space-y-7">
            <div className="rounded-md border bg-card p-5">
              <h2 className="text-base font-semibold">{t.gate}</h2>
              <p className="mt-3 flex items-start gap-2 rounded-md border border-brand-gold/50 bg-brand-parchment p-3 text-sm font-medium leading-6 text-brand-navy">
                <ShieldAlert className="mt-0.5 size-5 shrink-0 text-brand-gold" />
                {t.gateNote}
              </p>
              <div className="mt-4">
                <GateQuestions lang={lang} gate={gate} onChange={setGate} idPrefix="gate" />
              </div>
              {failed.length > 0 && (
                <div
                  role="alert"
                  className="mt-4 rounded-md bg-destructive/10 p-4 text-sm text-destructive"
                >
                  <p className="font-semibold">{t.gateFailed}</p>
                  <ul className="mt-2 list-disc space-y-1 ps-5">
                    {failed.map((c) => (
                      <li key={c.id}>{c[lang]}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="rounded-md border bg-card p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <Landmark className="size-5 text-brand-gold" />
                {t.screens}
              </h2>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{t.screensNote}</p>
              <div className="mt-4">
                <Label htmlFor="screen-basis">{t.basis}</Label>
                <Select value={basis} onValueChange={(v) => setBasis(v as ScreenBasis)}>
                  <SelectTrigger id="screen-basis" className="mt-2" aria-describedby="basis-note">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {screenBases.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item[lang]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p id="basis-note" className="mt-2 text-xs text-muted-foreground">
                  {t.basisNote}
                </p>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(
                  [
                    "marketCap",
                    "totalAssets",
                    "cashAndReceivables",
                    "interestBearingDebt",
                    "interestBearingDeposits",
                    "totalRevenue",
                    "nonCompliantRevenue",
                  ] as const
                ).map((key) => (
                  <div key={key}>
                    <Label htmlFor={`fig-${key}`}>{t[key]}</Label>
                    <Input
                      id={`fig-${key}`}
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="any"
                      className="mt-2"
                      value={figures[key] ?? ""}
                      onChange={(e) => setFigure(key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
              <ul className="mt-4 grid gap-2 text-sm">
                {result.screens.map((item) => (
                  <li
                    key={item.screen.id}
                    className={`flex items-center justify-between gap-3 rounded-md border px-3 py-2 ${item.passed === false ? (item.screen.kind === "trading" ? "border-brand-gold/60 bg-brand-parchment text-brand-navy" : "border-destructive/50 bg-destructive/10 text-destructive") : ""}`}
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
              {result.failedScreens.length > 0 && (
                <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
                  {t.screenFailed}{" "}
                  {result.failedScreens
                    .map((item) => screenLabel(item.screen, result.basis, lang))
                    .join(lang === "ar" ? "، " : ", ")}
                </p>
              )}
              {result.tradingAtParOnly && (
                <p className="mt-3 rounded-md border border-brand-gold/60 bg-brand-parchment p-3 text-sm text-brand-navy">
                  {t.tradingAtPar}
                </p>
              )}
            </div>

            {mode === "ai_review" && (
              <div className="rounded-md border border-brand-gold/40 bg-brand-parchment p-5">
                <Label>{t.evidence}</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-3 min-h-28 bg-background"
                />
                <Button
                  onClick={runAI}
                  disabled={busy || description.trim().length < 20}
                  className="mt-3 bg-brand-navy text-primary-foreground"
                >
                  <Sparkles />
                  {busy ? "…" : t.analyze}
                </Button>
                {aiNote && (
                  <p role="status" className="mt-3 text-sm leading-6">
                    {aiNote}
                  </p>
                )}
                {error && (
                  <p role="alert" className="mt-3 text-sm text-destructive">
                    {error}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-4">
              {axes.map((axis) => {
                const score = scores[axis.id] ?? null;
                const low = score !== null && score < structuralFailureThreshold;
                return (
                  <div
                    key={axis.id}
                    className={`rounded-md border bg-card p-5 ${low ? "border-destructive/50" : ""}`}
                  >
                    <div className="mb-4 flex items-baseline justify-between">
                      <div>
                        <h3 id={`axis-${axis.id}-label`} className="font-semibold">
                          {axis[lang]}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {t.weight} {axis.weight}%
                        </p>
                      </div>
                      <output
                        className={`rounded-md px-2.5 py-1 font-mono text-xl font-bold ${score === null ? "bg-muted text-muted-foreground" : scoreTone(score)}`}
                      >
                        {score ?? "—"}
                      </output>
                    </div>
                    <Slider
                      aria-labelledby={`axis-${axis.id}-label`}
                      aria-valuetext={score === null ? t.unset : `${score} / 100`}
                      value={[score ?? 0]}
                      max={100}
                      step={1}
                      onValueChange={(v) => setScores({ ...scores, [axis.id]: v[0] ?? 0 })}
                    />
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="lg:sticky lg:top-24 lg:self-start xl:top-36">
            <div
              aria-live="polite"
              aria-atomic="true"
              className="overflow-hidden rounded-md border bg-card shadow-sm"
            >
              <div className="bg-brand-navy p-6 text-primary-foreground">
                <p className="text-sm text-brand-gold-soft">{t.result}</p>
                <div className="mt-2 flex items-end justify-between">
                  <strong className="font-serif text-5xl">{result.score ?? "—"}</strong>
                  <span className="pb-1 text-sm">/ 100</span>
                </div>
              </div>
              <div className="space-y-5 p-6">
                <div>
                  <p className="text-xs text-muted-foreground">{t.level}</p>
                  <p className="mt-1 text-xl font-semibold">
                    {result.ineligible && result.ineligibleReason
                      ? ineligibleLabels[result.ineligibleReason][lang]
                      : (result.level?.[lang] ?? "—")}
                  </p>
                  {result.structuralFailure && (
                    <p className="mt-1 text-sm text-destructive">{t.structural}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 border-y py-4 text-xs sm:grid-cols-3">
                  {complianceLevels.map((level) => (
                    <div
                      key={level.id}
                      className={`rounded-md border p-2 ${result.level?.id === level.id && !result.ineligible ? "border-brand-gold bg-brand-parchment font-semibold" : "border-border text-muted-foreground"}`}
                    >
                      <span className="block">{level[lang]}</span>
                      <span className="font-mono">
                        {level.min === 0 ? "<45" : `${level.min}–${level.max}`}
                      </span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t.band}</p>
                  <p className="mt-1 font-semibold">{bandLabel}</p>
                </div>
                <div>
                  <Label htmlFor="assessment-risk">{t.risk}</Label>
                  <Select value={risk ?? ""} onValueChange={(v) => setRisk(v as RiskTier)}>
                    <SelectTrigger
                      id="assessment-risk"
                      className="mt-2"
                      aria-describedby="risk-guidance"
                    >
                      <SelectValue placeholder={t.unset} />
                    </SelectTrigger>
                    <SelectContent>
                      {riskTiers.map((tier) => (
                        <SelectItem key={tier.id} value={tier.id}>
                          {tier.id} — {tier[lang]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p id="risk-guidance" className="mt-2 text-xs text-muted-foreground">
                    {t.riskNote}{" "}
                    {
                      riskTiers.find((tier) => tier.id === risk)?.[
                        lang === "ar" ? "arHelp" : "enHelp"
                      ]
                    }
                  </p>
                </div>
                <div>
                  <Label htmlFor="assessment-special">{t.special}</Label>
                  <Select
                    value={specialState ?? "none"}
                    onValueChange={(v) =>
                      setSpecialState(v === "none" ? null : (v as SpecialStateId))
                    }
                  >
                    <SelectTrigger
                      id="assessment-special"
                      className="mt-2"
                      aria-describedby={result.special ? "special-guidance" : undefined}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t.specialNone}</SelectItem>
                      {specialStates.map((state) => (
                        <SelectItem key={state.id} value={state.id}>
                          {state[lang]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {result.special && (
                    <p id="special-guidance" className="mt-2 text-xs text-muted-foreground">
                      {result.special[lang === "ar" ? "arHelp" : "enHelp"]}
                    </p>
                  )}
                  {specialState === "under_remediation" && (
                    <div className="mt-3">
                      <Label htmlFor="remediation-deadline">{t.remediationDeadline}</Label>
                      <Input
                        id="remediation-deadline"
                        type="date"
                        className="mt-2"
                        value={remediationDeadline}
                        onChange={(e) => setRemediationDeadline(e.target.value)}
                        aria-describedby={!result.remediation ? "remediation-invalid" : undefined}
                      />
                      {!result.remediation && (
                        <p id="remediation-invalid" className="mt-2 text-xs text-destructive">
                          {t.remediationInvalid}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <div
                  className={`rounded-md p-4 ${adverse ? "bg-destructive/10 text-destructive" : "bg-brand-parchment text-brand-navy"}`}
                >
                  {positive ? <CheckCircle2 /> : <AlertTriangle />}
                  <p className="mt-2 text-xs font-medium opacity-75">{t.verdictLabel}</p>
                  <p className="mt-2 text-lg font-bold">{outcome}</p>
                  {result.outcome === "insufficient" && (
                    <p className="mt-2 text-sm leading-6">
                      {t.missing} {missingLabels.join(lang === "ar" ? "، " : ", ")}
                    </p>
                  )}
                  {positive && unevaluated.length > 0 && (
                    <p className="mt-2 text-sm leading-6">
                      {t.screensUnset}{" "}
                      {unevaluated
                        .map((item) => screenLabel(item.screen, result.basis, lang))
                        .join(lang === "ar" ? "، " : ", ")}
                    </p>
                  )}
                </div>
                {result.flagged.length > 0 && (
                  <div className="rounded-md border border-brand-gold/40 bg-brand-parchment/60 p-4 text-xs leading-5">
                    <p className="font-semibold">{t.flagged}</p>
                    <p className="mt-1">
                      {result.flagged.map((a) => a[lang]).join(lang === "ar" ? "، " : ", ")}
                    </p>
                  </div>
                )}
                <div className="border-t pt-4">
                  <Button
                    type="button"
                    onClick={saveResult}
                    disabled={saving || !complete}
                    variant="outline"
                    className="w-full"
                  >
                    <Save />
                    {saving ? t.saving : t.save}
                  </Button>
                  {!complete && (
                    <p className="mt-2 text-xs text-muted-foreground">{t.saveIncomplete}</p>
                  )}
                  {savedRef && (
                    <div
                      role="status"
                      className="mt-3 rounded-md border border-brand-gold/40 bg-brand-parchment p-3 text-sm"
                    >
                      <p className="text-xs text-muted-foreground">{t.saved}</p>
                      <p className="font-mono text-lg font-bold text-brand-navy">{savedRef}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {t.savedNote} {methodologyVersion}
                      </p>
                    </div>
                  )}
                  {error && mode !== "ai_review" && (
                    <p role="alert" className="mt-3 text-sm text-destructive">
                      {error}
                    </p>
                  )}
                </div>
                <p className="border-t pt-4 text-sm leading-6 text-foreground/80">{t.how}</p>
                <p className="border-t pt-4 text-xs leading-5 font-medium text-brand-navy">
                  {copy[lang].advisory}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
      <div
        aria-live="polite"
        aria-atomic="true"
        className="sticky bottom-0 z-40 border-t border-brand-gold/40 bg-brand-navy px-5 py-3 text-primary-foreground lg:hidden"
      >
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-brand-gold-soft">{t.result}</span>
          <span className="flex items-baseline gap-1">
            <strong className="font-mono text-2xl">{result.score ?? "—"}</strong>
            <small className="text-xs">/100</small>
          </span>
          <span className="truncate text-sm font-semibold">{outcome}</span>
        </div>
      </div>
    </SiteShell>
  );
}
