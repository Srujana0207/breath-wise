import { Info } from 'lucide-react';

interface NoticeBannerProps {
  title: string;
  description: string;
  tone?: 'mint' | 'neutral';
}

export function NoticeBanner({ title, description, tone = 'mint' }: NoticeBannerProps) {
  const containerStyles =
    tone === 'mint'
      ? 'bg-[#EDF6F1] border-[#D0E4D9] text-[#183C2E]'
      : 'bg-white border-[#E2E8E5] text-[#2F3E38]';

  const iconStyles = tone === 'mint' ? 'text-[#134E3A]' : 'text-[#5E7069]';

  return (
    <div
      role="note"
      className={`rounded-xl border px-4 py-3 flex items-start gap-3 ${containerStyles}`}
    >
      <Info className={`h-4 w-4 shrink-0 mt-0.5 ${iconStyles}`} aria-hidden="true" />
      <p className="text-xs sm:text-sm leading-relaxed">
        <span className="font-semibold">{title}:</span> {description}
      </p>
    </div>
  );
}
