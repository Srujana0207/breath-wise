import React, { useState } from 'react';
import { CheckSquare, Square, Plus, Leaf } from 'lucide-react';
import { NoticeBanner } from '../components/NoticeBanner';
import { PageHeader } from '../components/PageHeader';
import { INITIAL_SUSTAINABLE_ACTIONS, WEEKLY_IMPACT_SERIES } from '../data/mockData';
import { SustainableAction } from '../types/breathewise';

const CATEGORY_ESTIMATE_MAP: Record<SustainableAction['category'], number> = {
  Transport: 1.5,
  'Indoor Air': 0.3,
  'Energy & Cooking': 0.6,
};

export function ImpactPage() {
  const [actions, setActions] = useState<SustainableAction[]>(INITIAL_SUSTAINABLE_ACTIONS);
  const [selectedDay, setSelectedDay] = useState<string>('Fri');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<SustainableAction['category']>('Transport');

  const toggleAction = (id: string) => {
    setActions((prev) =>
      prev.map((act) => (act.id === id ? { ...act, completed: !act.completed } : act))
    );
  };

  const handleAddAction = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    const newItem: SustainableAction = {
      id: `act-${Date.now()}`,
      title: trimmed,
      category: newCategory,
      completed: true,
      estimatedCo2SavedKg: CATEGORY_ESTIMATE_MAP[newCategory],
      dateLabel: 'Added now · Demo Log',
    };

    setActions((prev) => [newItem, ...prev]);
    setNewTitle('');
  };

  const completedActions = actions.filter((a) => a.completed);
  const completedCount = completedActions.length;
  const totalCount = actions.length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const currentLogCo2 = completedActions.reduce(
    (sum, item) => sum + item.estimatedCo2SavedKg,
    0
  );
  const weeklyBaseCo2 = WEEKLY_IMPACT_SERIES.reduce((sum, d) => sum + d.co2AvoidedKg, 0);
  const combinedIllustrativeCo2 = weeklyBaseCo2 + (currentLogCo2 - 3.8);

  const maxChartValue = Math.max(...WEEKLY_IMPACT_SERIES.map((d) => d.co2AvoidedKg), 4);
  const activePoint =
    WEEKLY_IMPACT_SERIES.find((d) => d.day === selectedDay) ?? WEEKLY_IMPACT_SERIES[4];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Impact Tracker"
        subtitle="Track lower-emission habits and clean-air actions across your household."
      />

      <NoticeBanner
        title="DEMO ESTIMATES — NOT SCIENTIFICALLY VERIFIED SAVINGS"
        description="All CO₂e figures, progress percentages, and weekly chart values below are static demo estimates for prototype illustration—not scientifically verified carbon accounting or metered measurements."
      />

      {/* Progress Cards */}
      <section aria-label="Illustrative Progress Summary" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5E7069]">
            <span>Completed Actions</span>
            <span className="font-medium text-[#92400E]">DEMO · Illustrative</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-[#17221E] tabular-nums">
              {completedCount}
            </span>
            <span className="text-sm text-[#5E7069] tabular-nums">of {totalCount} logged</span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-[#EEF2F0] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#134E3A] transition-all duration-200"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#64746E] tabular-nums">
            {completionPct}% of demo checklist completed
          </p>
        </div>

        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5E7069]">
            <span>Est. CO₂e (Demo Only)</span>
            <span className="font-medium text-[#92400E]">DEMO ESTIMATE</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-[#134E3A] tabular-nums">
              {Math.max(0, combinedIllustrativeCo2).toFixed(1)}
            </span>
            <span className="text-sm text-[#5E7069]">kg CO₂e</span>
          </div>
          <p className="mt-3 text-xs text-[#4D5E57] leading-relaxed">
            Unverified 7-day demo estimate including {currentLogCo2.toFixed(1)} kg from active checklist items.
          </p>
        </div>

        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5E7069]">
            <span>Low-Emission Commutes</span>
            <span className="font-medium text-[#92400E]">DEMO · Illustrative</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-[#17221E] tabular-nums">
              {completedActions.filter((a) => a.category === 'Transport').length}
            </span>
            <span className="text-sm text-[#5E7069]">clean trips logged</span>
          </div>
          <p className="mt-3 text-xs text-[#4D5E57] leading-relaxed">
            Walking, cycling, metro, and bus swaps cut both tailpipe CO₂e and roadside PM2.5.
          </p>
        </div>
      </section>

      {/* Simple Weekly Bar Chart + Log Action Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-label="Weekly Illustrative Emissions Chart"
          className="lg:col-span-7 bg-white border border-[#E2E8E5] rounded-xl p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[#17221E]">
                7-Day Demo CO₂e Estimates
              </h2>
              <p className="text-xs text-[#64746E] mt-0.5">
                Select any day bar to inspect the unverified demo estimate (kg CO₂e, illustrative only).
              </p>
            </div>
            <div className="text-xs font-mono text-[#134E3A] font-medium tabular-nums">
              {activePoint.day}: {activePoint.co2AvoidedKg.toFixed(1)} kg CO₂e demo est. ({activePoint.actionsCount} actions)
            </div>
          </div>

          <div className="mt-6 pt-2">
            <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-44 border-b border-[#E2E8E5] pb-2">
              {WEEKLY_IMPACT_SERIES.map((point) => {
                const heightPct = Math.max(12, Math.round((point.co2AvoidedKg / maxChartValue) * 100));
                const isSelected = point.day === activePoint.day;
                return (
                  <button
                    key={point.day}
                    type="button"
                    onClick={() => setSelectedDay(point.day)}
                    aria-label={`${point.day}: ${point.co2AvoidedKg.toFixed(1)} kg CO2e illustrative estimate`}
                    className="h-full flex flex-col justify-end items-center gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A] rounded-md"
                  >
                    <span className="font-mono text-[11px] text-[#5E7069] tabular-nums">
                      {point.co2AvoidedKg.toFixed(1)}
                    </span>
                    <span
                      className={`w-full max-w-[38px] rounded-t-md transition-colors ${
                        isSelected
                          ? 'bg-[#134E3A]'
                          : 'bg-[#BFE0CE] group-hover:bg-[#7DB899]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-7 gap-2 sm:gap-3 pt-2 text-center">
              {WEEKLY_IMPACT_SERIES.map((point) => (
                <span
                  key={point.day}
                  className={`text-xs font-medium ${
                    point.day === activePoint.day ? 'text-[#134E3A] font-semibold' : 'text-[#64746E]'
                  }`}
                >
                  {point.day}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Quick Prototype Log Form */}
        <section
          aria-label="Log Prototype Sustainable Action"
          className="lg:col-span-5 bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-[#17221E]">
              Log a Sustainable Action
            </h2>
          </div>
          <p className="text-xs text-[#5E7069] leading-relaxed">
            Add a demo action below to test how the illustrative estimate updates locally.
          </p>

          <form onSubmit={handleAddAction} className="space-y-3.5">
            <div>
              <label htmlFor="action-title" className="block text-xs font-medium text-[#2F3E38] mb-1.5">
                Action description
              </label>
              <input
                id="action-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Took metro instead of driving"
                className="w-full h-10 px-3 rounded-lg border border-[#D4DDD8] bg-white text-sm text-[#17221E] placeholder:text-[#7A8A84] focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
              />
            </div>

            <div>
              <label htmlFor="action-category" className="block text-xs font-medium text-[#2F3E38] mb-1.5">
                Category (illustrative default applied)
              </label>
              <select
                id="action-category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as SustainableAction['category'])}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DDD8] bg-white text-sm text-[#17221E] focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
              >
                <option value="Transport">Transport (~1.5 kg CO₂e demo est.)</option>
                <option value="Energy & Cooking">Energy & Cooking (~0.6 kg CO₂e demo est.)</option>
                <option value="Indoor Air">Indoor Air (~0.3 kg CO₂e demo est.)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={!newTitle.trim()}
              className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#134E3A] text-white text-sm font-medium hover:bg-[#0F3F2F] disabled:opacity-45 disabled:cursor-not-allowed transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#134E3A]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add to Demo Log</span>
            </button>
          </form>
        </section>
      </div>

      {/* Completed & Planned Sustainable Actions List */}
      <section
        aria-label="Sustainable Actions Log"
        className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 bg-[#FAFBFB] border-b border-[#E2E8E5] flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[#17221E]">
            Sustainable Actions Log
          </h2>
          <span className="text-xs font-medium text-[#92400E]">DEMO · Illustrative estimates</span>
        </div>

        <div className="divide-y divide-[#EDF1EF]">
          {actions.map((action) => (
            <div
              key={action.id}
              className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#FAFBFB] transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => toggleAction(action.id)}
                  aria-pressed={action.completed}
                  aria-label={`Toggle "${action.title}"`}
                  className="mt-0.5 shrink-0 text-[#134E3A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A] rounded"
                >
                  {action.completed ? (
                    <CheckSquare className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Square className="h-5 w-5 text-[#7A8A84]" aria-hidden="true" />
                  )}
                </button>
                <div className="min-w-0">
                  <div
                    className={`text-sm font-medium ${
                      action.completed ? 'text-[#17221E]' : 'text-[#4D5E57]'
                    }`}
                  >
                    {action.title}
                  </div>
                  <div className="mt-0.5 text-xs text-[#64746E] flex items-center gap-2 flex-wrap">
                    <span>{action.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{action.dateLabel}</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <div className="font-mono text-sm font-semibold text-[#134E3A] tabular-nums">
                  +{action.estimatedCo2SavedKg.toFixed(1)} kg
                </div>
                <div className="text-[11px] text-[#64746E]">CO₂e demo est.</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
