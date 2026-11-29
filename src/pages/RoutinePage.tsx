import { useState } from 'react';
import { Sun, CloudSun, Moon, CheckSquare, Square, RotateCcw } from 'lucide-react';
import { NoticeBanner } from '../components/NoticeBanner';
import { PageHeader } from '../components/PageHeader';
import {
  BASE_ROUTINE_RECOMMENDATIONS,
  formatUserLocation,
  hasConfiguredLocation,
} from '../data/mockData';
import {
  AirQualityRecord,
  HouseholdProfile,
  RoutineCategory,
  RoutinePeriod,
} from '../types/breathewise';

interface RoutinePageProps {
  record: AirQualityRecord;
  household: HouseholdProfile;
}

const PERIOD_META: {
  id: RoutinePeriod;
  label: string;
  timeHint: string;
  icon: typeof Sun;
}[] = [
  { id: 'morning', label: 'Morning', timeHint: '06:30 – 11:00', icon: Sun },
  { id: 'afternoon', label: 'Afternoon', timeHint: '12:30 – 16:30', icon: CloudSun },
  { id: 'evening', label: 'Evening', timeHint: '18:00 – 22:30', icon: Moon },
];

const CATEGORY_LABELS: Record<RoutineCategory, string> = {
  indoor: 'Indoor Activity Suggestion',
  outdoor: 'Outdoor Activity Precaution',
  transport: 'Low-Emission Transport',
};

export function RoutinePage({ record, household }: RoutinePageProps) {
  const [filter, setFilter] = useState<'all' | RoutineCategory>('all');
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const toggleItem = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetChecklist = () => {
    setCompletedIds([]);
  };

  const filteredRecommendations = BASE_ROUTINE_RECOMMENDATIONS.filter((rec) =>
    filter === 'all' ? true : rec.category === filter
  );

  const totalCount = BASE_ROUTINE_RECOMMENDATIONS.length;
  const completedCount = completedIds.length;
  const locationConfigured = hasConfiguredLocation(household.location);
  const locationText = locationConfigured
    ? formatUserLocation(household.location)
    : 'your household (location not yet set)';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Routine"
        subtitle={`Morning, afternoon, and evening guidance for ${locationText} under the demo "${record.cpcbCategory}" CPCB preset.`}
        action={
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-[#4D5E57] tabular-nums whitespace-nowrap">
              {completedCount} of {totalCount} completed
            </span>
            <button
              type="button"
              onClick={resetChecklist}
              disabled={completedCount === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCE4DF] bg-white text-xs font-medium text-[#2F3E38] hover:bg-[#F3F6F4] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear checks</span>
            </button>
          </div>
        }
      />

      <NoticeBanner
        title="DEMO DATA — PROTOTYPE CONTENT"
        description="These morning, afternoon, and evening suggestions are static demonstration content adapted for Indian household practices—not live forecasting or medical advice."
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter routine recommendations"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E2E8E5] rounded-lg"
        >
          {(
            [
              { id: 'all', label: 'All Recommendations' },
              { id: 'indoor', label: 'Indoor Air' },
              { id: 'outdoor', label: 'Outdoor Precautions' },
              { id: 'transport', label: 'Low-Emission Transport' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A] ${
                  active
                    ? 'bg-[#134E3A] text-white'
                    : 'text-[#4D5E57] hover:text-[#17221E] hover:bg-[#F3F6F4]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {(household.hasChildren || household.hasElderly) && (
          <div className="text-xs text-[#4D5E57]">
            Profile focus: <span className="font-medium text-[#134E3A]">Children / elderly care active</span>
          </div>
        )}
      </div>

      {/* Morning, Afternoon, Evening Sections */}
      <div className="space-y-6">
        {PERIOD_META.map((period) => {
          const Icon = period.icon;
          const items = filteredRecommendations.filter((r) => r.period === period.id);
          if (items.length === 0) return null;

          const windowInfo = record.windows.find(
            (w) => w.period.toLowerCase() === period.id
          );

          return (
            <section
              key={period.id}
              aria-labelledby={`routine-${period.id}`}
              className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden"
            >
              <div className="px-5 py-4 bg-[#FAFBFB] border-b border-[#E2E8E5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                  <h2
                    id={`routine-${period.id}`}
                    className="font-display text-base font-semibold text-[#17221E]"
                  >
                    {period.label} Routine
                  </h2>
                  <span className="font-mono text-xs text-[#64746E] tabular-nums">
                    {period.timeHint}
                  </span>
                </div>
                {windowInfo ? (
                  <div className="text-xs text-[#5E7069]">
                    Demo CPCB outlook:{' '}
                    <span className="font-medium text-[#17221E]">
                      {windowInfo.expectedCategory}
                    </span>{' '}
                    · Prototype Content
                  </div>
                ) : null}
              </div>

              <div className="divide-y divide-[#EDF1EF]">
                {items.map((item) => {
                  const isChecked = completedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`p-5 flex items-start gap-4 transition-colors ${
                        isChecked ? 'bg-[#F8FBF9]' : 'bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        aria-pressed={isChecked}
                        aria-label={`Mark "${item.title}" as ${isChecked ? 'incomplete' : 'complete'}`}
                        className="mt-0.5 shrink-0 text-[#134E3A] hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A] rounded"
                      >
                        {isChecked ? (
                          <CheckSquare className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <Square className="h-5 w-5 text-[#7A8A84]" aria-hidden="true" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5E7069]">
                          <span className="font-medium text-[#134E3A]">
                            {CATEGORY_LABELS[item.category]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.estimatedImpact}</span>
                        </div>

                        <h3
                          className={`mt-1 font-display text-sm sm:text-base font-semibold ${
                            isChecked ? 'text-[#5E7069] line-through' : 'text-[#17221E]'
                          }`}
                        >
                          {item.title}
                        </h3>

                        <p className="mt-1.5 text-sm text-[#4D5E57] leading-relaxed">
                          {item.description}
                        </p>

                        <p className="mt-2 text-xs text-[#64746E]">
                          Why it helps: {item.reason}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
