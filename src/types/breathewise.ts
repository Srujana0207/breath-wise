export type PageId =
  | 'dashboard'
  | 'assistant'
  | 'routine'
  | 'impact'
  | 'profile';

/**
 * India CPCB National Air Quality Index categories.
 * Note: Actual AQI calculation and sub-index interpretation will be
 * implemented and validated in the Python backend.
 */
export type CpcbAqiCategory =
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe'
  | 'Unavailable';

export type AirDataStatus = 'demo' | 'fresh' | 'stale' | 'unavailable' | 'loading';

export interface UserLocation {
  city: string;
  state: string;
  pinCode: string;
}

export interface PollutantReading {
  id: 'pm25' | 'pm10';
  name: string;
  formula: string;
  value: number | null;
  unit: string;
  cpcbNaaqs24h: number;
  whoGuideline24h: number;
  statusLabel: string;
  description: string;
}

export interface HourlyWindowSummary {
  period: 'Morning' | 'Afternoon' | 'Evening';
  timeRange: string;
  expectedCategory: CpcbAqiCategory;
  pm25Estimate: number;
  guidance: string;
}

export interface AirQualityRecord {
  id: string;
  label: string;
  dataStatus: Exclude<AirDataStatus, 'loading'>;
  aqi: number | null;
  cpcbCategory: CpcbAqiCategory;
  prominentPollutant: string;
  dataSource: string;
  monitoringStation: string;
  lastUpdated: string;
  headlineSummary: string;
  dailyOverview: string;
  pollutants: {
    pm25: PollutantReading;
    pm10: PollutantReading;
  };
  /** Reserved for additional CPCB backend pollutants (NO2, SO2, CO, O3, NH3, Pb) */
  supportedCpcbPollutants: string[];
  windows: HourlyWindowSummary[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isPrototype?: boolean;
  topicTag?: string;
}

export interface ExamplePrompt {
  id: string;
  category: 'Air Pollution' | 'Indoor Air Quality' | 'Daily Routines';
  question: string;
  prototypeReply: string;
}

export type RoutinePeriod = 'morning' | 'afternoon' | 'evening';
export type RoutineCategory = 'indoor' | 'outdoor' | 'transport';

export interface RoutineRecommendation {
  id: string;
  period: RoutinePeriod;
  category: RoutineCategory;
  title: string;
  description: string;
  reason: string;
  estimatedImpact: string;
}

export interface SustainableAction {
  id: string;
  title: string;
  category: 'Transport' | 'Indoor Air' | 'Energy & Cooking';
  completed: boolean;
  estimatedCo2SavedKg: number;
  dateLabel: string;
}

export interface DailyImpactPoint {
  day: string;
  co2AvoidedKg: number;
  actionsCount: number;
}

export interface HouseholdProfile {
  location: UserLocation;
  householdSize: number | null;
  hasChildren: boolean;
  hasElderly: boolean;
  transportMethod: string;
  cookingMethod: string;
  indoorEquipment: string[];
}
