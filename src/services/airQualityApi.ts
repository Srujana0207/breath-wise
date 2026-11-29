
const API_BASE_URL = 'http://127.0.0.1:8000';

export interface AirMeasurement {
  sensor_id: number;
  pollutant: string;
  display_name: string;
  value: number;
  unit: string;
  observed_at: string | null;
  local_time: string | null;
  age_minutes: number | null;
  freshness: 'fresh' | 'stale' | 'unknown';
}

export interface StationAirQualityResponse {
  source: string;
  station_id: number;
  station_name: string;
  checked_at: string;
  freshness_limit_minutes: number;
  data_status: 'fresh' | 'stale' | 'unavailable';
  total_found: number;
  fresh_count: number;
  stale_count: number;
  unknown_count: number;
  fresh_measurements: AirMeasurement[];
  stale_measurements: AirMeasurement[];
  unknown_measurements: AirMeasurement[];
}

export async function fetchStationAirQuality(
  stationId: number
): Promise<StationAirQualityResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/stations/${stationId}/latest`
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch air quality data. HTTP ${response.status}`
    );
  }

  return (await response.json()) as StationAirQualityResponse;
}
