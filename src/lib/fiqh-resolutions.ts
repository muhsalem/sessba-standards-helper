import { z } from "zod";
import type { Lang } from "./ssesba-data";

// Official documents checked on 2026-12-30. Publication dates are not assessment review dates.
export const fiqhResolutions = [
  { id: "iifa-10", number: "10 (2/10)", ar: "التعامل المصرفي بالفوائد", en: "Interest-based banking", url: "https://iifa-aifi.org/ar/1598.html" },
  { id: "iifa-9", number: "9 (9/2)", ar: "التأمين وإعادة التأمين", en: "Insurance and reinsurance", url: "https://iifa-aifi.org/en/32229.html" },
  { id: "iifa-187", number: "187 (2/20)", ar: "التأمين التعاوني: الأحكام والضوابط", en: "Cooperative insurance: rulings and criteria", url: "https://iifa-aifi.org/en/33031.html" },
  { id: "iifa-40-41", number: "40–41 (2/5, 3/5)", ar: "الوفاء بالوعد والمرابحة للآمر بالشراء", en: "Promises and murabahah to the purchase orderer", url: "https://iifa-aifi.org/en/32332.html" },
  { id: "iifa-133", number: "133 (7/14)", ar: "المتأخرات في المؤسسات المالية الإسلامية", en: "Arrears in Islamic financial institutions", url: "https://iifa-aifi.org/ar/54153.html" },
  { id: "iifa-237", number: "237 (8/24)", ar: "العملات الإلكترونية — لا يُستنبط منه حكم جواز مطلق", en: "Electronic currencies — not an unconditional permissibility ruling", url: "https://iifa-aifi.org/en/5980.html" },
  { id: "iifa-265", number: "265 (10/26)", ar: "تناول وتسويق اللحوم المستزرعة — بضوابط", en: "Cultured meat consumption and marketing — subject to conditions", url: "https://iifa-aifi.org/ar/56053.html" },
] as const;
export const decisionTargets = ["riba", "maysir", "prohibited", "gharar", "contracts", "revenues", "financing", "operations", "governance", "disclosure", "risk", "outcome"] as const;
export const decisionCitationSchema = z.object({
  target: z.enum(decisionTargets),
  referenceId: z.enum(["iifa-10", "iifa-9", "iifa-187", "iifa-40-41", "iifa-133", "iifa-237", "iifa-265"]),
  clause: z.string().trim().max(300),
  applicability: z.string().trim().max(2000),
});
export type DecisionCitation = z.infer<typeof decisionCitationSchema>;
export function citationsComplete(citations: DecisionCitation[]) {
  return citations.every(c => c.clause.trim().length > 0 && c.applicability.trim().length > 0);
}
export function citationText(citations: DecisionCitation[], lang: Lang) {
  return citations.map(c => {
    const ref = fiqhResolutions.find(r => r.id === c.referenceId)!;
    return `${c.target}: ${ref[lang]} · ${ref.number}\n${c.clause}\n${c.applicability}\n${ref.url}`;
  }).join("\n\n");
}
export function reviewStamp(evaluate: boolean, now: string) {
  if (!evaluate) return null;
  return z.string().datetime().parse(now);
}
