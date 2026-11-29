import { AirDataStatus, PollutantReading } from '../types/breathewise';

interface PollutantCardProps {
  pollutant: PollutantReading;
  dataStatus: Exclude<AirDataStatus, 'loading'>;
}

export function PollutantCard({ pollutant, dataStatus }: PollutantCardProps) {
  const hasValue = pollutant.value !== null && dataStatus !== 'unavailable';
  const numericValue = pollutant.value ?? 0;
  const ratio = numericValue / pollutant.cpcbNaaqs24h;
  const barPercent = hasValue
    ? Math.min(100, Math.round((numericValue / (pollutant.cpcbNaaqs24h * 2.5)) * 100))
    : 0;

  const isAboveNaaqs = ratio > 1;
  const isHigh = ratio > 2;

  const statusToneClass = !hasValue
    ? 'text-[#5E7069]'
    : isHigh
    ? 'text-[#9A3412]'
    : isAboveNaaqs
    ? 'text-[#92400E]'
    : 'text-[#134E3A]';

  const barToneClass = isHigh
    ? 'bg-[#C2410C]'
    : isAboveNaaqs
    ? 'bg-[#B4690E]'
    : 'bg-[#16804A]';

  const statusTagText =
    dataStatus === 'demo'
      ? 'DEMO DATA — NOT LIVE'
      : dataStatus === 'stale'
      ? 'STALE READING'
      : 'UNAVAILABLE';

  return (
    <article className="bg-white border border-[#E2E8E5] rounded-xl p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#5E7069]">{pollutant.name}</div>
            <h3 className="mt-0.5 font-display text-lg font-semibold text-[#17221E]">
              {pollutant.formula} Concentration
            </h3>
          </div>
          <span
            className={`text-[11px] font-semibold tracking-wide whitespace-nowrap ${
              dataStatus === 'demo'
                ? 'text-[#92400E]'
                : dataStatus === 'stale'
                ? 'text-[#9A3412]'
                : 'text-[#5E7069]'
            }`}
          >
            {statusTagText}
          </span>
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-semibold tracking-tight text-[#17221E] tabular-nums">
            {hasValue ? numericValue.toFixed(1) : '—'}
          </span>
          <span className="text-sm text-[#5E7069] font-medium">{pollutant.unit}</span>
        </div>

        <p className={`mt-1.5 text-xs font-medium ${statusToneClass}`}>
          {hasValue ? pollutant.statusLabel : 'No pollutant concentration available'}
        </p>

        {/* Reference Bar against India CPCB NAAQS 24h Standard */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-[#64746E] mb-1.5 gap-2">
            <span>Relative to India NAAQS (24h)</span>
            <span className="font-mono tabular-nums whitespace-nowrap">
              NAAQS: {pollutant.cpcbNaaqs24h} {pollutant.unit} · WHO: {pollutant.whoGuideline24h}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#EEF2F0] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                hasValue ? barToneClass : 'bg-[#D5DDD8]'
              }`}
              style={{ width: `${barPercent}%` }}
            />
          </div>
        </div>
      </div>

      <p className="mt-4 pt-3.5 border-t border-[#EDF1EF] text-xs text-[#4D5E57] leading-relaxed">
        {pollutant.description}
      </p>
    </article>
  );
}
