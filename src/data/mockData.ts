import {
  AirQualityRecord,
  ChatMessage,
  DailyImpactPoint,
  ExamplePrompt,
  HouseholdProfile,
  RoutineRecommendation,
  SustainableAction,
  UserLocation,
} from '../types/breathewise';

export const EMPTY_HOUSEHOLD_PROFILE: HouseholdProfile = {
  location: {
    city: '',
    state: '',
    pinCode: '',
  },
  householdSize: null,
  hasChildren: false,
  hasElderly: false,
  transportMethod: '',
  cookingMethod: '',
  indoorEquipment: [],
};

export function formatUserLocation(location: UserLocation): string {
  const city = location.city.trim();
  const state = location.state.trim();
  const pin = location.pinCode.trim();

  if (!city && !state && !pin) {
    return 'Select your location';
  }

  const placeParts = [city, state].filter(Boolean).join(', ');
  if (placeParts && pin) {
    return `${placeParts} (${pin})`;
  }
  return placeParts || `PIN ${pin}`;
}

export function hasConfiguredLocation(location: UserLocation): boolean {
  return Boolean(location.city.trim() || location.state.trim() || location.pinCode.trim());
}

export const INDIAN_STATES_AND_UTS: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi (NCT)',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const TRANSPORT_OPTIONS = [
  'Walking / Bicycle',
  'Metro / Suburban Rail / Bus',
  'Auto-rickshaw / Shared cab',
  'Electric two-wheeler or car',
  'Petrol / Diesel two-wheeler',
  'Petrol / Diesel car',
  'Work from home (minimal commute)',
];

export const COOKING_OPTIONS = [
  'LPG cylinder stove with chimney / exhaust',
  'LPG cylinder stove without exhaust',
  'Piped natural gas (PNG) stove',
  'Induction / Electric cooktop',
  'Biomass / Firewood / Coal chulha',
];

export const EQUIPMENT_OPTIONS = [
  'HEPA Air Purifier',
  'Kitchen Chimney / Exhaust Fan',
  'Bathroom Exhaust Fan',
  'Split AC with Dust Filter',
  'Indoor PM2.5 / CO2 Monitor',
  'Cross-ventilation Window Mesh',
];

/**
 * Demonstration scenarios aligned with India's CPCB AQI categories.
 * Note: Values are static demonstration presets—not live readings and not
 * computed on the frontend. Python backend integration will supply real
 * CPCB AQI values and interpretations.
 */
export const DEMO_AIR_QUALITY_RECORDS: AirQualityRecord[] = [
  {
    id: 'demo-moderate',
    label: 'Moderate Demo (CPCB 101–200)',
    dataStatus: 'demo',
    aqi: 142,
    cpcbCategory: 'Moderate',
    prominentPollutant: 'PM2.5',
    dataSource: 'BreatheWise Static Demo Dataset (Not Live)',
    monitoringStation: 'Demo Placeholder — No live CAAQMS station connected',
    lastUpdated: 'Demo snapshot · Static reference',
    headlineSummary:
      'Illustrative Moderate CPCB condition: mild particulate buildup during peak road traffic hours.',
    dailyOverview:
      'In this demonstration preset, peak-hour traffic and calm winds coincide with elevated particulate levels. Once live station data is connected via the backend, ventilation and outdoor activity choices should follow actual measured readings rather than fixed clock times.',
    pollutants: {
      pm25: {
        id: 'pm25',
        name: 'Fine Particulate Matter',
        formula: 'PM2.5',
        value: 72.4,
        unit: 'µg/m³',
        cpcbNaaqs24h: 60,
        whoGuideline24h: 15,
        statusLabel: 'Above India NAAQS 24h limit (60 µg/m³) · Demo value',
        description:
          'Fine inhalable particles ≤2.5 µm from vehicle exhaust, road dust, and combustion that penetrate deep into the respiratory tract.',
      },
      pm10: {
        id: 'pm10',
        name: 'Coarse Particulate Matter',
        formula: 'PM10',
        value: 118.0,
        unit: 'µg/m³',
        cpcbNaaqs24h: 100,
        whoGuideline24h: 45,
        statusLabel: 'Above India NAAQS 24h limit (100 µg/m³) · Demo value',
        description:
          'Coarser dust, construction grit, and pollen ≤10 µm that irritate upper airways and eyes.',
      },
    },
    supportedCpcbPollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3', 'NH3', 'Pb'],
    windows: [
      {
        period: 'Morning',
        timeRange: '06:30 – 11:00',
        expectedCategory: 'Moderate',
        pm25Estimate: 78,
        guidance:
          'In this demo scenario, morning readings are Moderate; keep street-facing windows shut if outdoor readings remain elevated.',
      },
      {
        period: 'Afternoon',
        timeRange: '12:30 – 16:30',
        expectedCategory: 'Satisfactory',
        pm25Estimate: 48,
        guidance:
          'Only open windows briefly if actual measured outdoor readings drop into Good or Satisfactory ranges at that time.',
      },
      {
        period: 'Evening',
        timeRange: '18:00 – 22:30',
        expectedCategory: 'Moderate',
        pm25Estimate: 74,
        guidance:
          'Switch on kitchen chimney or exhaust while cooking dinner; keep outdoor doors closed if local smoke is present.',
      },
    ],
  },
  {
    id: 'demo-satisfactory',
    label: 'Satisfactory Demo (CPCB 51–100)',
    dataStatus: 'demo',
    aqi: 74,
    cpcbCategory: 'Satisfactory',
    prominentPollutant: 'PM10',
    dataSource: 'BreatheWise Static Demo Dataset (Not Live)',
    monitoringStation: 'Demo Placeholder — No live CAAQMS station connected',
    lastUpdated: 'Demo snapshot · Static reference',
    headlineSummary:
      'Illustrative Satisfactory CPCB condition: comfortable outdoor air with minor coarse dust.',
    dailyOverview:
      'In this demonstration preset, steady breeze keeps fine particulate concentrations below Indian 24-hour standards. When actual measured backend readings are similarly in Good or Satisfactory ranges, conditions generally support walking, cycling, and brief cross-ventilation.',
    pollutants: {
      pm25: {
        id: 'pm25',
        name: 'Fine Particulate Matter',
        formula: 'PM2.5',
        value: 34.2,
        unit: 'µg/m³',
        cpcbNaaqs24h: 60,
        whoGuideline24h: 15,
        statusLabel: 'Within India NAAQS 24h limit (60 µg/m³) · Demo value',
        description:
          'Low-to-moderate fine particle concentration; minimal respiratory discomfort for most households.',
      },
      pm10: {
        id: 'pm10',
        name: 'Coarse Particulate Matter',
        formula: 'PM10',
        value: 68.5,
        unit: 'µg/m³',
        cpcbNaaqs24h: 100,
        whoGuideline24h: 45,
        statusLabel: 'Within India NAAQS 24h limit (100 µg/m³) · Demo value',
        description:
          'Moderate suspended road dust; damp-mopping floors keeps indoor dust settled.',
      },
    },
    supportedCpcbPollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3', 'NH3', 'Pb'],
    windows: [
      {
        period: 'Morning',
        timeRange: '06:30 – 11:00',
        expectedCategory: 'Satisfactory',
        pm25Estimate: 35,
        guidance:
          'In this demo preset, Satisfactory readings support normal morning commutes and airing rooms if local roadside traffic is light.',
      },
      {
        period: 'Afternoon',
        timeRange: '12:30 – 16:30',
        expectedCategory: 'Good',
        pm25Estimate: 26,
        guidance:
          'In this demo preset, Good readings support outdoor errands; always verify measured outdoor air quality once live feeds are connected.',
      },
      {
        period: 'Evening',
        timeRange: '18:00 – 22:30',
        expectedCategory: 'Satisfactory',
        pm25Estimate: 38,
        guidance: 'Use kitchen ventilation during evening cooking and keep balconies dust-free.',
      },
    ],
  },
  {
    id: 'demo-poor',
    label: 'Very Poor Demo (CPCB 301–400)',
    dataStatus: 'demo',
    aqi: 336,
    cpcbCategory: 'Very Poor',
    prominentPollutant: 'PM2.5',
    dataSource: 'BreatheWise Static Demo Dataset (Not Live)',
    monitoringStation: 'Demo Placeholder — No live CAAQMS station connected',
    lastUpdated: 'Demo snapshot · Static reference',
    headlineSummary:
      'Illustrative Very Poor CPCB condition: stagnant winter inversion trapping high particulate loads.',
    dailyOverview:
      'In this demonstration preset, low wind speed and temperature inversion keep particulate levels high throughout the day. Children, elderly adults, and anyone with respiratory sensitivity should stay indoors with windows sealed, run HEPA filtration if available, and use a well-fitted N95 mask outdoors.',
    pollutants: {
      pm25: {
        id: 'pm25',
        name: 'Fine Particulate Matter',
        formula: 'PM2.5',
        value: 168.5,
        unit: 'µg/m³',
        cpcbNaaqs24h: 60,
        whoGuideline24h: 15,
        statusLabel: '2.8x above India NAAQS 24h limit (60 µg/m³) · Demo value',
        description:
          'Heavy accumulation of fine combustion particulates and haze; minimize outdoor physical exertion.',
      },
      pm10: {
        id: 'pm10',
        name: 'Coarse Particulate Matter',
        formula: 'PM10',
        value: 284.0,
        unit: 'µg/m³',
        cpcbNaaqs24h: 100,
        whoGuideline24h: 45,
        statusLabel: '2.8x above India NAAQS 24h limit (100 µg/m³) · Demo value',
        description:
          'Dense suspended dust and aerosol particulates; avoid sweeping outdoors and seal door gaps.',
      },
    },
    supportedCpcbPollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3', 'NH3', 'Pb'],
    windows: [
      {
        period: 'Morning',
        timeRange: '06:30 – 11:00',
        expectedCategory: 'Very Poor',
        pm25Estimate: 185,
        guidance: 'Avoid early-morning outdoor jogging; keep doors and windows sealed tightly.',
      },
      {
        period: 'Afternoon',
        timeRange: '12:30 – 16:30',
        expectedCategory: 'Poor',
        pm25Estimate: 145,
        guidance: 'Keep outdoor trips brief; wear an N95 mask if commuting along busy roads.',
      },
      {
        period: 'Evening',
        timeRange: '18:00 – 22:30',
        expectedCategory: 'Very Poor',
        pm25Estimate: 178,
        guidance: 'Avoid incense, candles, or high-smoke frying indoors; keep bedroom air filtered.',
      },
    ],
  },
];

export const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  {
    id: 'p1',
    category: 'Air Pollution',
    question: 'How is India’s CPCB AQI different from PM2.5 and PM10 readings?',
    prototypeReply:
      'Demo Prototype Response: PM2.5 and PM10 measure actual particle mass concentration in micrograms per cubic metre (µg/m³) in the air. India’s CPCB National AQI translates up to 8 pollutants (including PM2.5, PM10, NO2, SO2, CO, O3, NH3, Pb) into a single 0–500 index across 6 categories (Good to Severe) based on the worst-performing pollutant. In production, the Python backend will calculate and validate the exact CPCB AQI.',
  },
  {
    id: 'p2',
    category: 'Indoor Air Quality',
    question: 'How can we reduce indoor particles during Indian kitchen cooking?',
    prototypeReply:
      'Demo Prototype Response: High-heat tempering (tadka) and frying release bursts of fine PM2.5, while gas stoves also emit NO2. Switch on your kitchen chimney or exhaust fan before lighting the stove, cover pans whenever possible, and keep exhaust running for 10 minutes after cooking. If you do not have an outdoor-vented chimney, open a kitchen window away from traffic when outdoor air is cleaner.',
  },
  {
    id: 'p3',
    category: 'Daily Routines',
    question: 'When should we open windows vs. keep them closed on hazy days?',
    prototypeReply:
      'Demo Prototype Response: There is no single clock hour that is always cleaner across all Indian cities, seasons, or weather patterns. Once backend station data is connected, check actual measured outdoor AQI before opening windows—air out rooms briefly only when outdoor air is measured as Good or Satisfactory, and keep windows closed when readings are Moderate, Poor, or worse.',
  },
  {
    id: 'p4',
    category: 'Daily Routines',
    question: 'What low-emission commute swaps help reduce street-level exposure?',
    prototypeReply:
      'Demo Prototype Response: Choosing routes set back from heavy arterial traffic can sometimes help reduce direct roadside exhaust exposure, though local wind and surrounding emissions still affect air quality. For emissions, replacing short solo motorized trips with walking, cycling, metro, or bus travel helps reduce per-person tailpipe output.',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome-1',
    sender: 'assistant',
    text: 'Welcome to the BreatheWise Assistant prototype. Ask about CPCB AQI vs. pollutant concentrations, indoor kitchen/home air practices, or daily low-exposure routines, or choose an example question to preview a pre-authored demo response.',
    timestamp: 'Demo Session',
    isPrototype: true,
    topicTag: 'DEMO RESPONSE · Pre-authored Prototype Guidance',
  },
];

export const BASE_ROUTINE_RECOMMENDATIONS: RoutineRecommendation[] = [
  {
    id: 'r-m1',
    period: 'morning',
    category: 'indoor',
    title: 'Check measured outdoor air quality before opening windows in the morning',
    description:
      'Do not assume morning air is clean. When backend monitoring shows elevated outdoor particulates—or visible traffic haze is present—keep street-facing windows closed and damp-mop hard floors instead of dry sweeping.',
    reason: 'Ventilation decisions should follow measured outdoor AQI and local traffic conditions rather than fixed assumptions.',
    estimatedImpact: 'Supports lower indoor dust (demo guidance)',
  },
  {
    id: 'r-m2',
    period: 'morning',
    category: 'outdoor',
    title: 'Condition morning outdoor activity on measured AQI and prefer lower-traffic routes',
    description:
      'Schedule vigorous outdoor walks or school commutes only when actual measured outdoor air quality is within safe limits for your household. Where practical, using quieter inner lanes away from heavy traffic may help reduce direct tailpipe exposure, though surrounding ambient pollution still applies.',
    reason: 'Direct roadside exhaust tends to be higher beside congested lanes, though moving one street away does not guarantee clean air.',
    estimatedImpact: 'Exposure awareness (demo guidance)',
  },
  {
    id: 'r-m3',
    period: 'morning',
    category: 'transport',
    title: 'Shift short errands under 3 km to walking, cycling, or public transit when outdoor air permits',
    description:
      'When outdoor conditions are suitable for walking or cycling, skip short petrol or diesel trips for daily errands, or use metro and public buses where available.',
    reason: 'Short cold-start motorized trips contribute to local tailpipe emissions.',
    estimatedImpact: '~1.4 kg CO2e (demo estimate, not verified)',
  },
  {
    id: 'r-a1',
    period: 'afternoon',
    category: 'indoor',
    title: 'Ventilate only if actual afternoon outdoor readings are measured as Good or Satisfactory',
    description:
      'Afternoon air is not automatically cleaner—wind speed, regional dust, and ozone vary by day and region. Check current measured outdoor air quality once backend feeds are connected before opening windows for cross-ventilation; keep windows closed if air remains Moderate or worse.',
    reason: 'Safe cross-ventilation depends on real-time measured outdoor air quality rather than time of day alone.',
    estimatedImpact: 'Conditional indoor air exchange',
  },
  {
    id: 'r-a2',
    period: 'afternoon',
    category: 'outdoor',
    title: 'Verify afternoon AQI before outdoor play and reduce exertion if haze persists',
    description:
      'Parks or vegetated areas away from highways may experience slightly less direct roadside dust in some conditions, but vegetation does not guarantee safe air during regional haze or high-AQI episodes. Check measured AQI first and move play indoors when readings are Poor or worse.',
    reason: 'Higher breathing rates during exercise increase particle intake whenever ambient AQI is elevated.',
    estimatedImpact: 'Conditional respiratory precaution',
  },
  {
    id: 'r-a3',
    period: 'afternoon',
    category: 'transport',
    title: 'Combine household errands into a single off-peak trip',
    description:
      'Batch pharmacy, market, and bank visits together or carry a cloth bag on foot (when outdoor air quality allows) to cut repeated motorized trips.',
    reason: 'Reduces congestion idling and cumulative vehicle emissions.',
    estimatedImpact: '~1.1 kg CO2e (demo estimate, not verified)',
  },
  {
    id: 'r-e1',
    period: 'evening',
    category: 'indoor',
    title: 'Use kitchen chimney/exhaust and pot lids during dinner prep',
    description:
      'Run the chimney or exhaust fan before starting high-heat tempering or frying and keep it running for 10 minutes after finishing. Minimize indoor incense or mosquito coils in closed rooms.',
    reason: 'Cooking fumes and indoor combustion are major indoor particle sources regardless of outdoor time of day.',
    estimatedImpact: 'Supports cleaner indoor air (demo guidance)',
  },
  {
    id: 'r-e2',
    period: 'evening',
    category: 'outdoor',
    title: 'Check evening measured AQI and seal gaps if local smoke or waste burning occurs',
    description:
      'Avoid assuming evening air will clear quickly. If measured outdoor readings deteriorate or local biomass/waste smoke is noticeable, stay indoors, close balcony doors, and run indoor filtration if available.',
    reason: 'Calm evening conditions can allow local smoke to linger near ground level.',
    estimatedImpact: 'Overnight exposure precaution',
  },
  {
    id: 'r-e3',
    period: 'evening',
    category: 'transport',
    title: 'Prepare tomorrow’s metro card, bicycle, or carpool plan',
    description:
      'Setting up transit passes or shared rides the night before makes lower-emission commuting easier when outdoor conditions support active travel.',
    reason: 'Advance planning supports consistent lower-emission travel choices.',
    estimatedImpact: 'Habit preparation (demo guidance)',
  },
];

export const INITIAL_SUSTAINABLE_ACTIONS: SustainableAction[] = [
  {
    id: 'act-1',
    title: 'Took metro / public bus instead of solo two-wheeler or car',
    category: 'Transport',
    completed: true,
    estimatedCo2SavedKg: 2.4,
    dateLabel: 'Demo Log · Illustrative',
  },
  {
    id: 'act-2',
    title: 'Ran kitchen chimney / exhaust fan for full dinner cooking',
    category: 'Indoor Air',
    completed: true,
    estimatedCo2SavedKg: 0.2,
    dateLabel: 'Demo Log · Illustrative',
  },
  {
    id: 'act-3',
    title: 'Walked for neighborhood market errand (2 km)',
    category: 'Transport',
    completed: true,
    estimatedCo2SavedKg: 0.7,
    dateLabel: 'Demo Log · Illustrative',
  },
  {
    id: 'act-4',
    title: 'Used pressure cooker / covered pots to cut cooking fuel',
    category: 'Energy & Cooking',
    completed: true,
    estimatedCo2SavedKg: 0.5,
    dateLabel: 'Demo Log · Illustrative',
  },
  {
    id: 'act-5',
    title: 'Cleaned AC / purifier pre-filter dust mesh',
    category: 'Indoor Air',
    completed: false,
    estimatedCo2SavedKg: 0.3,
    dateLabel: 'Planned · Demo Log',
  },
  {
    id: 'act-6',
    title: 'Shared cab or carpool for office commute',
    category: 'Transport',
    completed: false,
    estimatedCo2SavedKg: 1.8,
    dateLabel: 'Planned · Demo Log',
  },
];

export const WEEKLY_IMPACT_SERIES: DailyImpactPoint[] = [
  { day: 'Mon', co2AvoidedKg: 2.1, actionsCount: 2 },
  { day: 'Tue', co2AvoidedKg: 3.2, actionsCount: 3 },
  { day: 'Wed', co2AvoidedKg: 1.8, actionsCount: 2 },
  { day: 'Thu', co2AvoidedKg: 2.7, actionsCount: 3 },
  { day: 'Fri', co2AvoidedKg: 3.6, actionsCount: 4 },
  { day: 'Sat', co2AvoidedKg: 1.5, actionsCount: 2 },
  { day: 'Sun', co2AvoidedKg: 2.6, actionsCount: 2 },
];
