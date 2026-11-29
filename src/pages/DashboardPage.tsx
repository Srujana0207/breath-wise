
import {
  MapPin,
  Clock,
  Database,
  Radio,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

import { LocationSelector } from '../components/LocationSelector';
import { NoticeBanner } from '../components/NoticeBanner';
import { PageHeader } from '../components/PageHeader';
import { PollutantCard } from '../components/PollutantCard';
import {
  formatUserLocation,
  hasConfiguredLocation,
} from '../data/mockData';

import {
  AirDataStatus,
  AirQualityRecord,
  CpcbAqiCategory,
  HouseholdProfile,
  PageId,
  UserLocation,
} from '../types/breathewise';

interface DashboardPageProps {
  records: AirQualityRecord[];
  selectedRecordId: string;
  onSelectRecord: (id: string) => void;
  dataStatus: AirDataStatus;
  onSelectDataStatus: (status: AirDataStatus) => void;
  household: HouseholdProfile;
  onUpdateLocation: (loc: UserLocation) => void;
  onNavigate: (page: PageId) => void;
}

function getCpcbCategoryStyles(category: CpcbAqiCategory) {
  switch (category) {
    case 'Good':
      return {
        text: 'text-[#134E3A]',
        surface: 'bg-[#E8F3ED] border-[#CBE2D5]',
        range: '0–50',
      };
    case 'Satisfactory':
      return {
        text: 'text-[#166534]',
        surface: 'bg-[#ECFDF3] border-[#CBE7D5]',
        range: '51–100',
      };
    case 'Moderate':
      return {
        text: 'text-[#92400E]',
        surface: 'bg-[#FEF7EB] border-[#F2DFBE]',
        range: '101–200',
      };
    case 'Poor':
      return {
        text: 'text-[#9A3412]',
        surface: 'bg-[#FFF3EC] border-[#F6D3C1]',
        range: '201–300',
      };
    case 'Very Poor':
      return {
        text: 'text-[#991B1B]',
        surface: 'bg-[#FEF2F2] border-[#FECACA]',
        range: '301–400',
      };
    case 'Severe':
      return {
        text: 'text-[#7F1D1D]',
        surface: 'bg-[#FEE2E2] border-[#FCA5A5]',
        range: '401–500',
      };
    case 'Unavailable':
    default:
      return {
        text: 'text-[#4D5E57]',
        surface: 'bg-[#F3F6F4] border-[#DCE4DF]',
        range: 'N/A',
      };
  }
}

const DATA_STATUS_META: Record<
  AirDataStatus,
  { badge: string; detail: string; toneClass: string }
> = {
  demo: {
    badge: 'DEMO DATA — NOT LIVE',
    detail: 'Showing static demonstration data. These values are not current station measurements.',
    toneClass: 'bg-[#FEF7EB] border-[#F2DFBE] text-[#92400E]',
  },
  fresh: {
    badge: 'FRESH STATION READINGS',
    detail: 'Recent pollutant measurements were successfully retrieved from the connected OpenAQ station. CPCB AQI is not yet calculated.',
    toneClass: 'bg-[#E8F3ED] border-[#CBE2D5] text-[#134E3A]',
  },
  stale: {
    badge: 'STALE READING',
    detail: 'The available pollutant measurements are older than the configured freshness threshold. They may not reflect current outdoor air.',
    toneClass: 'bg-[#FFF3EC] border-[#F6D3C1] text-[#9A3412]',
  },
  unavailable: {
    badge: 'DATA UNAVAILABLE',
    detail: 'The backend could not retrieve usable pollutant measurements. Try again later.',
    toneClass: 'bg-[#F3F6F4] border-[#DCE4DF] text-[#4D5E57]',
  },
  loading: {
    badge: 'FETCHING STATION DATA',
    detail: 'Connecting to the air-quality backend and retrieving station measurements.',
    toneClass: 'bg-[#EDF6F1] border-[#CBE2D5] text-[#134E3A]',
  },
};

export function DashboardPage({
  records,
  selectedRecordId,
  onSelectRecord,
  dataStatus,
  onSelectDataStatus,
  household,
  onUpdateLocation,
  onNavigate,
}: DashboardPageProps) {
  const record =
    records.find((r) => r.id === selectedRecordId) ?? records[0];

  const categoryStyle = getCpcbCategoryStyles(
    dataStatus === 'unavailable' || dataStatus === 'fresh'
      ? 'Unavailable'
      : record.cpcbCategory
  );

  const statusMeta = DATA_STATUS_META[dataStatus];
  const locationConfigured = hasConfiguredLocation(household.location);
  const locationDisplay = formatUserLocation(household.location);

  const hasSensitiveGroup =
    household.hasChildren || household.hasElderly;

  const hasHepa = household.indoorEquipment.some(
    (eq) =>
      eq.toLowerCase().includes('hepa') ||
      eq.toLowerCase().includes('chimney')
  );

  const effectiveTimestamp =
    dataStatus === 'unavailable'
      ? 'No timestamp available'
      : dataStatus === 'loading'
        ? 'Fetching timestamp...'
        : dataStatus === 'stale'
          ? record.lastUpdated
          : record.lastUpdated;

  const effectiveStation =
    dataStatus === 'unavailable'
      ? 'No usable station data'
      : record.monitoringStation;

  const isLive = dataStatus === 'fresh' || dataStatus === 'stale';

  if (!record && dataStatus !== 'loading' && dataStatus !== 'unavailable') {
    return (
      <div className="p-6 text-sm text-red-700">
        No air-quality record is available to display.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Air Quality Dashboard"
        subtitle="Air-quality station readings, pollutant concentrations, and household exposure guidance."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#5E7069]">
              Prototype UI-State Testing:
            </span>

            <div
              role="group"
              aria-label="Prototype UI-state testing controls"
              className="flex items-center gap-1 p-1 bg-white border border-[#E2E8E5] rounded-lg"
            >
              {(
                [
                  { id: 'demo', label: 'Demo' },
                  { id: 'stale', label: 'Stale' },
                  { id: 'unavailable', label: 'Unavailable' },
                  { id: 'loading', label: 'Loading' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSelectDataStatus(st.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    dataStatus === st.id
                      ? 'bg-[#134E3A] text-white'
                      : 'text-[#4D5E57] hover:bg-[#F3F6F4]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <div
        role="status"
        className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${statusMeta.toneClass}`}
      >
        <div className="flex items-start gap-2.5">
          {dataStatus === 'fresh' ? (
            <CheckCircle2
              className="h-4 w-4 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          ) : (
            <AlertTriangle
              className="h-4 w-4 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          )}

          <p className="text-xs sm:text-sm leading-relaxed">
            <span className="font-semibold">{statusMeta.badge}:</span>{' '}
            {statusMeta.detail}
          </p>
        </div>

        {dataStatus === 'demo' && (
          <div
            role="group"
            aria-label="Select demonstration CPCB category"
            className="flex items-center gap-1 p-1 bg-white/80 border border-black/10 rounded-lg"
          >
            {records.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectRecord(item.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                  item.id === record?.id
                    ? 'bg-[#134E3A] text-white'
                    : 'text-[#2F3E38] hover:bg-white'
                }`}
              >
                {item.cpcbCategory}
              </button>
            ))}
          </div>
        )}
      </div>

      <LocationSelector
        location={household.location}
        onApplyLocation={onUpdateLocation}
        title="Your Location (All India)"
        compact
      />

      {dataStatus === 'loading' && (
        <section
          aria-label="Loading air quality data"
          className="space-y-4"
        >
          <div className="bg-white border border-[#E2E8E5] rounded-xl p-6 animate-pulse space-y-4">
            <div className="h-4 w-56 bg-[#E6ECE9] rounded" />
            <div className="h-8 w-3/4 bg-[#E6ECE9] rounded" />
            <div className="h-4 w-1/2 bg-[#E6ECE9] rounded" />
          </div>
        </section>
      )}

      {dataStatus === 'unavailable' && (
        <section
          aria-label="Air quality data unavailable"
          className="bg-white border border-[#E2E8E5] rounded-xl p-8 text-center space-y-4"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3F6F4] text-[#4D5E57]">
            <Radio className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="max-w-lg mx-auto space-y-1.5">
            <h2 className="font-display text-lg font-semibold text-[#17221E]">
              Air-quality measurements are currently unavailable
            </h2>
            <p className="text-sm text-[#4D5E57] leading-relaxed">
              {locationConfigured
                ? `The connected test station did not return usable measurements. Your selected location is ${locationDisplay}, but dynamic location-to-station matching is not integrated yet.`
                : 'Select your City, State, and PIN code above. Dynamic station matching will be integrated after this test connection.'}
            </p>
          </div>

          <div className="text-xs text-[#64746E]">
            Data Status: UNAVAILABLE · {effectiveTimestamp}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onSelectDataStatus('demo')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#134E3A] text-white text-xs font-medium"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              View Demonstration Data
            </button>

            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="px-4 py-2 rounded-lg border border-[#DCE4DF] bg-white text-xs font-medium text-[#2F3E38]"
            >
              Open General Daily Routine
            </button>
          </div>
        </section>
      )}

      {(dataStatus === 'demo' ||
        dataStatus === 'fresh' ||
        dataStatus === 'stale') && (
        <>
          <section
            aria-label="Air Quality Overview"
            className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5E7069]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#17221E]">
                    <MapPin className="h-3.5 w-3.5 text-[#134E3A]" />
                    {locationDisplay}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold">
                    {statusMeta.badge}
                  </span>
                </div>

                <div className="pt-0.5">
                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-semibold ${categoryStyle.surface} ${categoryStyle.text}`}
                  >
                    {record.cpcbCategory === 'Good' ||
                    record.cpcbCategory === 'Satisfactory' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <ShieldAlert className="h-3.5 w-3.5" />
                    )}

                    <span>
                      CPCB Category:{' '}
                      {dataStatus === 'fresh'
                        ? 'Unavailable'
                        : record.cpcbCategory}{' '}
                      ({categoryStyle.range})
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-xl sm:text-2xl font-bold text-[#17221E]">
                    {record.headlineSummary}
                  </h2>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs border-t border-[#EDF1EF]">
                  <div>
                    <dt className="text-[#64746E] flex items-center gap-1.5">
                      <Database className="h-3.5 w-3.5" />
                      Data Source
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#17221E]">
                      {record.dataSource}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[#64746E] flex items-center gap-1.5">
                      <Radio className="h-3.5 w-3.5" />
                      Monitoring Station
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#17221E]">
                      {effectiveStation}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[#64746E] flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      Observation Timestamp
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#17221E]">
                      {effectiveTimestamp}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="shrink-0 flex lg:flex-col items-center lg:items-end justify-between gap-4 border-t lg:border-t-0 lg:border-l border-[#EDF1EF] pt-4 lg:pt-0 lg:pl-6">
                <div className="lg:text-right">
                  <div className="text-xs font-medium text-[#5E7069]">
                    Data Status
                  </div>
                  <div className="mt-0.5 text-xs font-semibold">
                    {statusMeta.badge}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('routine')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#134E3A] text-white text-xs font-medium"
                >
                  View Daily Routine
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </section>

          <section
            aria-label="CPCB AQI and Pollutant Concentrations"
            className="space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
              <h2 className="font-display text-base font-semibold text-[#17221E]">
                CPCB Index & Pollutant Concentrations
              </h2>
              <span className="text-xs text-[#64746E]">
                AQI is separate from raw pollutant concentrations
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <article className="bg-white border border-[#E2E8E5] rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-[#5E7069]">
                    Composite Index (0–500)
                  </div>

                  <h3 className="mt-0.5 font-display text-lg font-semibold text-[#17221E]">
                    India CPCB AQI
                  </h3>

                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="font-mono text-3xl font-semibold text-[#17221E]">
                      {record.aqi ?? '—'}
                    </span>

                    <span className="text-sm font-semibold text-[#4D5E57]">
                      {record.cpcbCategory}
                    </span>
                  </div>

                  <div className="mt-2 text-xs text-[#4D5E57]">
                    Prominent pollutant:{' '}
                    <span className="font-medium text-[#17221E]">
                      {record.prominentPollutant}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="text-xs text-[#64746E] mb-1.5">
                      CPCB 6-category scale
                    </div>

                    <div className="grid grid-cols-6 gap-1 text-[10px] text-center">
                      {[
                        { label: 'Good', bg: 'bg-[#16804A] text-white' },
                        { label: 'Satis.', bg: 'bg-[#4ADE80] text-[#143322]' },
                        { label: 'Mod.', bg: 'bg-[#FACC15] text-[#422006]' },
                        { label: 'Poor', bg: 'bg-[#FB923C] text-[#431407]' },
                        { label: 'V.Poor', bg: 'bg-[#EF4444] text-white' },
                        { label: 'Severe', bg: 'bg-[#991B1B] text-white' },
                      ].map((band) => (
                        <div
                          key={band.label}
                          className={`py-1 rounded font-medium ${band.bg}`}
                        >
                          {band.label}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="mt-4 pt-3.5 border-t border-[#EDF1EF] text-xs text-[#4D5E57] leading-relaxed">
                  CPCB AQI requires validated pollutant sub-indices and
                  sufficient observation data. It is not inferred from
                  individual PM2.5 or PM10 readings.
                </p>
              </article>

              <PollutantCard
                pollutant={record.pollutants.pm25}
                dataStatus={dataStatus}
              />

              <PollutantCard
                pollutant={record.pollutants.pm10}
                dataStatus={dataStatus}
              />
            </div>
          </section>

          <section
            aria-label="Daily Air Quality Summary"
            className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-[#17221E]">
                  Daily Air-Quality Summary
                </h2>

                <p className="text-xs text-[#64746E] mt-0.5">
                  {locationConfigured
                    ? locationDisplay
                    : 'Location not configured'}
                  {household.householdSize
                    ? ` · ${household.householdSize} members`
                    : ''}
                  {household.cookingMethod
                    ? ` · ${household.cookingMethod}`
                    : ''}
                </p>
              </div>

              <span className="text-xs font-semibold">
                {statusMeta.badge}
              </span>
            </div>

            <p className="text-sm text-[#2F3E38] leading-relaxed">
              {record.dailyOverview}
            </p>

            <div className="rounded-lg bg-[#F6F8F7] border border-[#E2E8E5] p-4 text-xs sm:text-sm text-[#2F3E38] leading-relaxed">
              <span className="font-semibold text-[#134E3A]">
                Household context:{' '}
              </span>

              {hasSensitiveGroup
                ? 'Your household profile includes children or elderly members. Consider reducing prolonged outdoor exposure when pollutant levels are elevated.'
                : 'Complete your Household Profile to personalize household guidance.'}

              {hasHepa
                ? ' Your configured HEPA filtration or kitchen exhaust equipment can support indoor air-quality management.'
                : ' Consider appropriate kitchen exhaust ventilation during cooking.'}
            </div>

            {record.windows.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                {record.windows.map((win) => (
                  <div
                    key={win.period}
                    className="border border-[#E2E8E5] rounded-lg p-4 bg-[#FAFBFB]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-[#17221E]">
                        {win.period}
                      </span>

                      <span className="font-mono text-xs text-[#5E7069]">
                        {win.timeRange}
                      </span>
                    </div>

                    <div className="mt-1.5 text-xs text-[#4D5E57]">
                      {win.expectedCategory} · ~{win.pm25Estimate} µg/m³
                      PM2.5
                    </div>

                    <p className="mt-2.5 text-xs text-[#4D5E57] leading-relaxed">
                      {win.guidance}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <NoticeBanner
              tone="neutral"
              title="Data source and calculation status"
              description={
                isLive
                  ? `Measurements are retrieved from ${record.dataSource}. CPCB AQI remains unavailable until validated calculation requirements are met.`
                  : `Demonstration data is being displayed. Supported parameters: ${record.supportedCpcbPollutants.join(', ')}.`
              }
            />
          </section>
        </>
      )}
    </div>
  );
}
