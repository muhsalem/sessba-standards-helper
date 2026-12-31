import { fiqhResolutions } from "@/lib/fiqh-resolutions";
import type { Lang } from "@/lib/ssesba-data";

export function FiqhReferences({ lang }: { lang: Lang }) {
  const en = lang === "en";
  return <details className="mx-auto my-6 max-w-7xl rounded-lg border border-brand-gold/30 p-5 text-foreground">
    <summary className="cursor-pointer font-semibold">{en ? "Fiqh academy resolution documents" : "وثائق قرارات مجمع الفقه الإسلامي الدولي"}</summary>
    <p className="my-3 text-sm leading-7">{en ? "Official source documents, not blanket approvals of an entity. The reviewer must identify the clause and explain applicability to each decision. Numerical weights and thresholds are not academy resolutions. Unlinked decisions remain pending documentation. Source verification: 2026-12-30; this is not an assessment review date. Some sources are available in Arabic or English only." : "وثائق المصدر الرسمية، وليست اعتمادًا شاملًا لكيان. يحدد المراجع البند ويعلّل انطباقه على كل قرار. الأوزان والحدود العددية ليست قرارات مجمعية. القرارات غير المرتبطة تبقى بانتظار التوثيق. تحقق المصادر: 2026-12-30، وليس تاريخ مراجعة نموذج. بعض المصادر متاح بالعربية أو الإنجليزية فقط."}</p>
    <ul className="grid gap-3 sm:grid-cols-2">{fiqhResolutions.map(r => <li key={r.id}><a className="underline underline-offset-4" href={r.url} target="_blank" rel="noopener noreferrer">{r[lang]} · <span dir="ltr">{r.number}</span></a></li>)}</ul>
  </details>;
}
