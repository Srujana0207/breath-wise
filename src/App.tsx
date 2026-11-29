
import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import {
  DEMO_AIR_QUALITY_RECORDS,
  EMPTY_HOUSEHOLD_PROFILE,
} from './data/mockData';
import { AssistantPage } from './pages/AssistantPage';
import { DashboardPage } from './pages/DashboardPage';
import { ImpactPage } from './pages/ImpactPage';
import { ProfilePage } from './pages/ProfilePage';
import { RoutinePage } from './pages/RoutinePage';
import {
  AirDataStatus,
  AirQualityRecord,
  HouseholdProfile,
  PageId,
  PollutantReading,
  UserLocation,
} from './types/breathewise';
import {
  AirMeasurement,
  fetchStationAirQuality,
} from './services/airQualityApi';

const PROFILE_STORAGE_KEY = 'breathewise_india_household_v2';
const TEST_STATION_ID = 407;
const REFRESH_INTERVAL = 5 * 60 * 1000;

function loadInitialProfile(): HouseholdProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return EMPTY_HOUSEHOLD_PROFILE;

    const parsed = JSON.parse(raw) as Partial<HouseholdProfile>;
    const rawLoc = parsed.location;

    return {
      location: {
        city: typeof rawLoc?.city === 'string' ? rawLoc.city : '',
        state: typeof rawLoc?.state === 'string' ? rawLoc.state : '',
        pinCode: typeof rawLoc?.pinCode === 'string' ? rawLoc.pinCode : '',
      },
      householdSize:
        typeof parsed.householdSize === 'number' && parsed.householdSize > 0
          ? parsed.householdSize
          : null,
      hasChildren:
        typeof parsed.hasChildren === 'boolean' ? parsed.hasChildren : false,
      hasElderly:
        typeof parsed.hasElderly === 'boolean' ? parsed.hasElderly : false,
      transportMethod:
        typeof parsed.transportMethod === 'string' ? parsed.transportMethod : '',
      cookingMethod:
        typeof parsed.cookingMethod === 'string' ? parsed.cookingMethod : '',
      indoorEquipment: Array.isArray(parsed.indoorEquipment)
        ? parsed.indoorEquipment.filter(
            (item): item is string => typeof item === 'string'
          )
        : [],
    };
  } catch {
    return EMPTY_HOUSEHOLD_PROFILE;
  }
}

function findPollutantMeasurement(
  measurements: AirMeasurement[],
  pollutant: 'pm25' | 'pm10'
): AirMeasurement | undefined {
  return measurements.find((measurement) => {
    const name = `${measurement.pollutant} ${measurement.display_name}`
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');

    if (pollutant === 'pm25') {
      return name.includes('pm25');
    }

    return name.includes('pm10');
  });
}

function mapPollutant(
  template: PollutantReading,
  measurement?: AirMeasurement
): PollutantReading {
  if (!measurement) {
    return {
      ...template,
      value: null,
      statusLabel: 'Unavailable',
      description: 'No usable OpenAQ measurement is available for this pollutant.',
    };
  }

  return {
    ...template,
    value: measurement.value,
    unit: measurement.unit,
    statusLabel:
      measurement.freshness === 'fresh' ? 'Fresh reading' : 'Stale reading',
    description: `Observed at ${
      measurement.local_time ?? measurement.observed_at ?? 'unknown time'
    }. Source: OpenAQ.`,
  };
}

function mapApiResponseToRecord(
  response: Awaited<ReturnType<typeof fetchStationAirQuality>>
): AirQualityRecord {
  const template = DEMO_AIR_QUALITY_RECORDS[0];

  const pm25 =
    findPollutantMeasurement(response.fresh_measurements, 'pm25') ??
    findPollutantMeasurement(response.stale_measurements, 'pm25');

  const pm10 =
    findPollutantMeasurement(response.fresh_measurements, 'pm10') ??
    findPollutantMeasurement(response.stale_measurements, 'pm10');

  const usableMeasurements = [pm25, pm10].filter(
    (measurement): measurement is AirMeasurement => Boolean(measurement)
  );

  const bothFresh =
    pm25?.freshness === 'fresh' && pm10?.freshness === 'fresh';

  const recordStatus: Exclude<AirDataStatus, 'loading'> =
    bothFresh
      ? 'fresh'
      : usableMeasurements.length > 0
        ? 'stale'
        : 'unavailable';

  const timestamps = usableMeasurements
    .map((measurement) => measurement.observed_at)
    .filter((timestamp): timestamp is string => Boolean(timestamp))
    .sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );

  return {
    ...template,
    id: `openaq-${response.station_id}`,
    label: `OpenAQ station ${response.station_id}`,
    dataStatus: recordStatus,
    aqi: null,
    cpcbCategory: 'Unavailable',
    prominentPollutant: 'PM2.5 and PM10',
    dataSource: response.source,
    monitoringStation: `${response.station_name} (test station)`,
    lastUpdated: timestamps[0] ?? response.checked_at,
    headlineSummary:
      'Pollutant concentrations are retrieved from OpenAQ. A validated CPCB AQI is not available from this endpoint.',
    dailyOverview:
      'These are station measurements, not a validated 24-hour CPCB AQI calculation.',
    pollutants: {
      pm25: mapPollutant(template.pollutants.pm25, pm25),
      pm10: mapPollutant(template.pollutants.pm10, pm10),
    },
    supportedCpcbPollutants: [],
    windows: [],
  };
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');

  const [selectedRecordId, setSelectedRecordId] = useState<string>(
    DEMO_AIR_QUALITY_RECORDS[0].id
  );

  const [dataStatus, setDataStatus] =
    useState<AirDataStatus>('loading');

  const [liveRecord, setLiveRecord] =
    useState<AirQualityRecord | null>(null);

  const [household, setHousehold] =
    useState<HouseholdProfile>(loadInitialProfile);

  useEffect(() => {
    let active = true;

    const loadAirQuality = async () => {
      try {
        const response = await fetchStationAirQuality(TEST_STATION_ID);

        if (!active) return;

        const mappedRecord = mapApiResponseToRecord(response);

        setLiveRecord(mappedRecord);
        setSelectedRecordId(mappedRecord.id);
        setDataStatus(mappedRecord.dataStatus);
      } catch (error) {
        console.error('Failed to load OpenAQ data:', error);

        if (active) {
          setDataStatus('unavailable');
        }
      }
    };

    void loadAirQuality();

    const intervalId = window.setInterval(() => {
      void loadAirQuality();
    }, REFRESH_INTERVAL);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const activeRecord =
    liveRecord ?? DEMO_AIR_QUALITY_RECORDS[0];

  const records = liveRecord
    ? [liveRecord]
    : DEMO_AIR_QUALITY_RECORDS;

  const handleSaveHousehold = (updated: HouseholdProfile) => {
    setHousehold(updated);

    try {
      window.localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(updated)
      );
    } catch {
      // Ignore storage failures in restricted environments.
    }
  };

  const handleUpdateLocation = (nextLocation: UserLocation) => {
    handleSaveHousehold({
      ...household,
      location: nextLocation,
    });
  };

  const handleResetHousehold = () => {
    setHousehold(EMPTY_HOUSEHOLD_PROFILE);

    try {
      window.localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
      // Ignore storage failures in restricted environments.
    }
  };

  return (
    <Layout
      activePage={activePage}
      onNavigate={setActivePage}
      household={household}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          records={records}
          selectedRecordId={liveRecord?.id ?? selectedRecordId}
          onSelectRecord={setSelectedRecordId}
          dataStatus={dataStatus}
          onSelectDataStatus={setDataStatus}
          household={household}
          onUpdateLocation={handleUpdateLocation}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'assistant' && (
        <AssistantPage
          record={activeRecord}
          household={household}
        />
      )}

      {activePage === 'routine' && (
        <RoutinePage
          record={activeRecord}
          household={household}
        />
      )}

      {activePage === 'impact' && <ImpactPage />}

      {activePage === 'profile' && (
        <ProfilePage
          household={household}
          onSaveHousehold={handleSaveHousehold}
          onResetHousehold={handleResetHousehold}
        />
      )}
    </Layout>
  );
}
