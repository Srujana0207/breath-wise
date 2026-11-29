import { useState } from 'react';
import { LocateFixed, MapPin, Check } from 'lucide-react';
import {
  INDIAN_STATES_AND_UTS,
  formatUserLocation,
  hasConfiguredLocation,
} from '../data/mockData';
import { UserLocation } from '../types/breathewise';

interface LocationSelectorProps {
  location: UserLocation;
  onApplyLocation: (next: UserLocation) => void;
  title?: string;
  compact?: boolean;
}

export function LocationSelector({
  location,
  onApplyLocation,
  title = 'Location Configuration',
  compact = false,
}: LocationSelectorProps) {
  const [city, setCity] = useState(location.city);
  const [state, setState] = useState(location.state);
  const [pinCode, setPinCode] = useState(location.pinCode);
  const [gpsNoticeOpen, setGpsNoticeOpen] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [pinError, setPinError] = useState('');

  // Sync local inputs when parent location resets or updates externally
  const parentSignature = `${location.city}|${location.state}|${location.pinCode}`;
  const [lastParentSig, setLastParentSig] = useState(parentSignature);
  if (parentSignature !== lastParentSig) {
    setCity(location.city);
    setState(location.state);
    setPinCode(location.pinCode);
    setLastParentSig(parentSignature);
    setPinError('');
  }

  const handlePinChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 6);
    setPinCode(digitsOnly);
    setPinError('');
    setSavedFeedback(false);
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPin = pinCode.trim();
    if (trimmedPin && trimmedPin.length !== 6) {
      setPinError('Please enter a valid 6-digit Indian PIN code or leave it blank.');
      return;
    }
    onApplyLocation({
      city: city.trim(),
      state: state.trim(),
      pinCode: trimmedPin,
    });
    setSavedFeedback(true);
  };

  const handleClear = () => {
    setCity('');
    setState('');
    setPinCode('');
    setPinError('');
    setSavedFeedback(false);
    onApplyLocation({ city: '', state: '', pinCode: '' });
  };

  const isConfigured = hasConfiguredLocation(location);

  return (
    <section
      aria-label={title}
      className="bg-white border border-[#E2E8E5] rounded-xl p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5E7069]">
            <MapPin className="h-3.5 w-3.5 text-[#134E3A] shrink-0" aria-hidden="true" />
            <span>{title}</span>
          </div>
          <div className="mt-1 font-display text-sm sm:text-base font-semibold text-[#17221E] truncate">
            {isConfigured ? formatUserLocation(location) : 'Select your location'}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setGpsNoticeOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCE4DF] bg-[#FAFBFB] text-xs font-medium text-[#2F3E38] hover:bg-[#F0F5F2] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A]"
        >
          <LocateFixed className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
          <span>Detect via GPS (Future)</span>
        </button>
      </div>

      {gpsNoticeOpen && (
        <div
          role="status"
          className="rounded-lg border border-[#D4E2DA] bg-[#F2F8F4] px-3.5 py-2.5 text-xs text-[#234335] leading-relaxed"
        >
          GPS auto-detection is reserved for future browser geolocation and Python backend
          integration. For now, please select your City, State, and 6-digit PIN code below.
        </div>
      )}

      <form
        onSubmit={handleApply}
        className={`grid grid-cols-1 ${
          compact ? 'sm:grid-cols-12' : 'sm:grid-cols-12'
        } gap-3 items-end`}
      >
        <div className="sm:col-span-4">
          <label
            htmlFor="loc-city"
            className="block text-xs font-medium text-[#2F3E38] mb-1"
          >
            City / Town
          </label>
          <input
            id="loc-city"
            type="text"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setSavedFeedback(false);
            }}
            placeholder="Select your location (City)"
            className="w-full h-10 px-3 rounded-lg border border-[#D4DDD8] bg-white text-sm text-[#17221E] placeholder:text-[#7A8A84] focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
          />
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="loc-state"
            className="block text-xs font-medium text-[#2F3E38] mb-1"
          >
            State / Union Territory
          </label>
          <select
            id="loc-state"
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              setSavedFeedback(false);
            }}
            className="w-full h-10 px-3 rounded-lg border border-[#D4DDD8] bg-white text-sm text-[#17221E] focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
          >
            <option value="">Select state / UT</option>
            {INDIAN_STATES_AND_UTS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="loc-pin"
            className="block text-xs font-medium text-[#2F3E38] mb-1"
          >
            PIN Code
          </label>
          <input
            id="loc-pin"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pinCode}
            onChange={(e) => handlePinChange(e.target.value)}
            placeholder="6 digits"
            className="w-full h-10 px-3 rounded-lg border border-[#D4DDD8] bg-white text-sm font-mono tabular-nums text-[#17221E] placeholder:font-sans placeholder:text-[#7A8A84] focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
          />
        </div>

        <div className="sm:col-span-2 flex items-center gap-2">
          <button
            type="submit"
            className="flex-1 h-10 px-3.5 rounded-lg bg-[#134E3A] text-white text-xs font-medium hover:bg-[#0F3F2F] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#134E3A]"
          >
            Set Location
          </button>
          {isConfigured && (
            <button
              type="button"
              onClick={handleClear}
              className="h-10 px-2.5 rounded-lg border border-[#DCE4DF] bg-white text-xs font-medium text-[#4D5E57] hover:bg-[#F3F6F4] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A]"
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {pinError && (
        <p role="alert" className="text-xs text-[#9A3412] font-medium">
          {pinError}
        </p>
      )}

      {savedFeedback && !pinError && (
        <p className="text-xs text-[#134E3A] font-medium flex items-center gap-1.5">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Location updated locally ({formatUserLocation(location)}).</span>
        </p>
      )}
    </section>
  );
}
