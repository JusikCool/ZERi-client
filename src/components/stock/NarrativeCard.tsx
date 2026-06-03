import { Sparkles } from "lucide-react";
import { stripNarrativeSectionHeaders } from "../../utils/narrative";

type NarrativeCardProps = {
  detailedNarrative: string | null;
  detailedNarrativeBaseDate: string | null;
  summaryNarrative: string | null;
  asOf: string;
};

function NarrativeCard({
  detailedNarrative,
  detailedNarrativeBaseDate,
  summaryNarrative,
  asOf,
}: NarrativeCardProps) {
  const isDetailed = !!detailedNarrative;
  const text = detailedNarrative ?? summaryNarrative;
  const paragraphs = text ? stripNarrativeSectionHeaders(text) : [];
  const isStale = isDetailed && detailedNarrativeBaseDate !== asOf;

  if (paragraphs.length === 0) return null;

  return (
    <div className="rounded-[20px] bg-white px-5 py-4 shadow-[0_8px_24px_rgba(15,23,42,0.03)]">
      <div className="mb-2 flex items-center gap-1.5">
        {isDetailed && <Sparkles size={13} className="text-violet-400" strokeWidth={1.8} />}
        <span className="text-[12px] font-semibold text-slate-400">
          {isDetailed ? "AI 해설" : "요약"}
        </span>
        {isStale && (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-500">
            묵은 데이터
          </span>
        )}
      </div>
      <div className="space-y-3 text-[14px] leading-relaxed text-slate-700">
        {paragraphs.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}

export default NarrativeCard;
