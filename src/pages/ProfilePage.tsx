import React, { useEffect, useState } from 'react';
import { Check, LocateFixed, RotateCcw } from 'lucide-react';
import { NoticeBanner } from '../components/NoticeBanner';
import { PageHeader } from '../components/PageHeader';
import {
  COOKING_OPTIONS,
  EMPTY_HOUSEHOLD_PROFILE,
  EQUIPMENT_OPTIONS,
  INDIAN_STATES_AND_UTS,
  TRANSPORT_OPTIONS,
  formatUserLocation,
  hasConfiguredLocation,
} from '../data/mockData';
import { HouseholdProfile } from '../types/breathewise';

interface ProfilePageProps {
  household: HouseholdProfile;
  onSaveHousehold: (updated: HouseholdProfile) => void;
  onResetHousehold: () => void;
}

export function ProfilePage({
  household,
  onSaveHousehold,
  onResetHousehold,
}: ProfilePageProps) {
  const [draft, setDraft] = useState<HouseholdProfile>(household);
  const [savedNotice, setSavedNotice] = useState(false);
  const [pinError, setPinError] = useState('');
  const [gpsNoticeOpen, setGpsNoticeOpen] = useState(false);

  useEffect(() => {
    setDraft(household);
  }, [household]);

  const handleToggleEquipment = (item: string) => {
    setSavedNotice(false);
    setDraft((prev) => ({
      ...prev,
      indoorEquipment: prev.indoorEquipment.includes(item)
        ? prev.indoorEquipment.filter((eq) => eq !== item)
        : [...prev.indoorEquipment, item],
    }));
  };

  const handlePinChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 6);
    setSavedNotice(false);
    setPinError('');
    setDraft((prev) => ({
      ...prev,
      location: { ...prev.location, pinCode: digitsOnly },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPin = draft.location.pinCode.trim();
    if (trimmedPin && trimmedPin.length !== 6) {
      setPinError('Please enter a valid 6-digit Indian PIN code or leave it blank.');
      return;
    }

    onSaveHousehold({
      ...draft,
      location: {
        city: draft.location.city.trim(),
        state: draft.location.state.trim(),
        pinCode: trimmedPin,
      },
      householdSize:
        draft.householdSize && draft.householdSize > 0
          ? Math.min(25, Math.round(draft.householdSize))
          : null,
    });
    setPinError('');
    setSavedNotice(true);
  };

  const handleClearProfile = () => {
    onResetHousehold();
    setDraft(EMPTY_HOUSEHOLD_PROFILE);
    setPinError('');
    setSavedNotice(false);
  };

  const savedLocationLabel = formatUserLocation(household.location);
  const hasSavedLocation = hasConfiguredLocation(household.location);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Household Profile"
        subtitle="Enter your location across India and household details without any pre-filled personal assumptions."
        action={
          <button
            type="button"
            onClick={handleClearProfile}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DCE4DF] bg-white text-xs font-medium text-[#2F3E38] hover:bg-[#F3F6F4] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Profile</span>
          </button>
        }
      />

      <NoticeBanner
        title="Local Device Storage (localStorage)"
        description="Your household profile is stored in your browser's localStorage and persists locally on this device across reloads, but it is not synchronized with a cloud database or external server."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-6"
        >
          {/* Location: City, State, PIN Code + Future GPS */}
          <fieldset className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <legend className="text-sm font-display font-semibold text-[#17221E]">
                Location (India)
              </legend>
              <button
                type="button"
                onClick={() => setGpsNoticeOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCE4DF] bg-[#FAFBFB] text-xs font-medium text-[#2F3E38] hover:bg-[#F0F5F2] transition-colors whitespace-nowrap self-start sm:self-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A]"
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
                GPS location detection will be connected in a future release. Please enter your City,
                State / Union Territory, and 6-digit PIN code below.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-5">
                <label
                  htmlFor="profile-city"
                  className="block text-xs font-medium text-[#2F3E38] mb-1.5"
                >
                  City / Town
                </label>
                <input
                  id="profile-city"
                  type="text"
                  value={draft.location.city}
                  onChange={(e) => {
                    setSavedNotice(false);
                    setDraft((prev) => ({
                      ...prev,
                      location: { ...prev.location, city: e.target.value },
                    }));
                  }}
                  placeholder="Select your location (City)"
                  className="w-full h-10 px-3.5 rounded-lg border border-[#D4DDD8] bg-white text-sm text-[#17221E] placeholder:text-[#7A8A84] focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
                />
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="profile-state"
                  className="block text-xs font-medium text-[#2F3E38] mb-1.5"
                >
                  State / Union Territory
                </label>
                <select
                  id="profile-state"
                  value={draft.location.state}
                  onChange={(e) => {
                    setSavedNotice(false);
                    setDraft((prev) => ({
                      ...prev,
                      location: { ...prev.location, state: e.target.value },
                    }));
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

              <div className="sm:col-span-3">
                <label
                  htmlFor="profile-pin"
                  className="block text-xs font-medium text-[#2F3E38] mb-1.5"
                >
                  PIN Code
                </label>
                <input
                  id="profile-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={draft.location.pinCode}
                  onChange={(e) => handlePinChange(e.target.value)}
                  placeholder="6-digit PIN"
                  className="w-full h-10 px-3.5 rounded-lg border border-[#D4DDD8] bg-white text-sm font-mono tabular-nums text-[#17221E] placeholder:font-sans placeholder:text-[#7A8A84] focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
                />
              </div>
            </div>

            {pinError && (
              <p role="alert" className="text-xs text-[#9A3412] font-medium">
                {pinError}
              </p>
            )}
          </fieldset>

          {/* Household Size & Composition */}
          <div className="pt-4 border-t border-[#EDF1EF] space-y-4">
            <div className="max-w-xs">
              <label
                htmlFor="profile-size"
                className="block text-xs font-medium text-[#2F3E38] mb-1.5"
              >
                Household Size (Number of people)
              </label>
              <input
                id="profile-size"
                type="number"
                min={1}
                max={25}
                value={draft.householdSize ?? ''}
                onChange={(e) => {
                  setSavedNotice(false);
                  const val = e.target.value;
                  setDraft((prev) => ({
                    ...prev,
                    householdSize: val === '' ? null : Math.max(1, Number(val)),
                  }));
                }}
                placeholder="Enter number of members"
                className="w-full h-10 px-3.5 rounded-lg border border-[#D4DDD8] bg-white text-sm font-mono tabular-nums text-[#17221E] placeholder:font-sans placeholder:text-[#7A8A84] focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
              />
            </div>

            <fieldset>
              <legend className="text-xs font-medium text-[#2F3E38] mb-3">
                Household Composition (Children or Elderly Members)
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-start gap-3 p-3.5 rounded-lg border border-[#E2E8E5] bg-[#FAFBFB] cursor-pointer hover:bg-[#F3F7F5] transition-colors">
                  <input
                    type="checkbox"
                    checked={draft.hasChildren}
                    onChange={(e) => {
                      setSavedNotice(false);
                      setDraft((prev) => ({ ...prev, hasChildren: e.target.checked }));
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-[#B7C4BD] text-[#134E3A] focus:ring-[#134E3A]"
                  />
                  <span>
                    <span className="block text-sm font-medium text-[#17221E]">
                      Children at home
                    </span>
                    <span className="block text-xs text-[#5E7069] mt-0.5">
                      Includes infants, toddlers, or school-age children
                    </span>
                  </span>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-lg border border-[#E2E8E5] bg-[#FAFBFB] cursor-pointer hover:bg-[#F3F7F5] transition-colors">
                  <input
                    type="checkbox"
                    checked={draft.hasElderly}
                    onChange={(e) => {
                      setSavedNotice(false);
                      setDraft((prev) => ({ ...prev, hasElderly: e.target.checked }));
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-[#B7C4BD] text-[#134E3A] focus:ring-[#134E3A]"
                  />
                  <span>
                    <span className="block text-sm font-medium text-[#17221E]">
                      Elderly members
                    </span>
                    <span className="block text-xs text-[#5E7069] mt-0.5">
                      Older adults (60+) needing lower particle exposure
                    </span>
                  </span>
                </label>
              </div>
            </fieldset>
          </div>

          {/* Typical Transport & Cooking Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#EDF1EF]">
            <div>
              <label
                htmlFor="profile-transport"
                className="block text-xs font-medium text-[#2F3E38] mb-1.5"
              >
                Typical Transport Method
              </label>
              <select
                id="profile-transport"
                value={draft.transportMethod}
                onChange={(e) => {
                  setSavedNotice(false);
                  setDraft((prev) => ({ ...prev, transportMethod: e.target.value }));
                }}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DDD8] bg-white text-sm text-[#17221E] focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
              >
                <option value="">Select typical transport method</option>
                {TRANSPORT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-cooking"
                className="block text-xs font-medium text-[#2F3E38] mb-1.5"
              >
                Cooking Fuel or Method
              </label>
              <select
                id="profile-cooking"
                value={draft.cookingMethod}
                onChange={(e) => {
                  setSavedNotice(false);
                  setDraft((prev) => ({ ...prev, cookingMethod: e.target.value }));
                }}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DDD8] bg-white text-sm text-[#17221E] focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
              >
                <option value="">Select cooking fuel or method</option>
                {COOKING_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Indoor Air-Quality Equipment */}
          <fieldset className="pt-4 border-t border-[#EDF1EF]">
            <legend className="text-xs font-medium text-[#2F3E38] mb-3">
              Indoor Air-Quality Equipment
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {EQUIPMENT_OPTIONS.map((item) => {
                const checked = draft.indoorEquipment.includes(item);
                return (
                  <label
                    key={item}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#EDF6F1] border-[#BFD9CB] text-[#134E3A]'
                        : 'bg-[#FAFBFB] border-[#E2E8E5] text-[#2F3E38] hover:bg-[#F3F6F4]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleEquipment(item)}
                      className="h-4 w-4 rounded border-[#B7C4BD] text-[#134E3A] focus:ring-[#134E3A]"
                    />
                    <span className="text-xs sm:text-sm font-medium">{item}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Submit Row */}
          <div className="pt-3 border-t border-[#EDF1EF] flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-[#134E3A] font-medium min-h-[20px] flex items-center gap-1.5">
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Household profile saved locally in browser localStorage (this device only).</span>
                </>
              ) : null}
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#134E3A] text-white text-sm font-medium hover:bg-[#0F3F2F] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#134E3A]"
            >
              Save Household Profile
            </button>
          </div>
        </form>

        {/* Active Profile Summary */}
        <aside
          aria-label="Current Saved Household Summary"
          className="lg:col-span-4 bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-base font-semibold text-[#17221E]">
            Saved Household Summary
          </h2>

          <dl className="space-y-3 text-sm divide-y divide-[#EDF1EF]">
            <div className="pt-1">
              <dt className="text-xs text-[#64746E]">Location</dt>
              <dd
                className={`mt-0.5 font-medium ${
                  hasSavedLocation ? 'text-[#17221E]' : 'text-[#5E7069]'
                }`}
              >
                {savedLocationLabel}
              </dd>
            </div>
            <div className="pt-3">
              <dt className="text-xs text-[#64746E]">Household Size</dt>
              <dd className="mt-0.5 font-medium text-[#17221E] tabular-nums">
                {household.householdSize
                  ? `${household.householdSize} ${
                      household.householdSize === 1 ? 'member' : 'members'
                    }`
                  : 'Not specified'}
              </dd>
            </div>
            <div className="pt-3">
              <dt className="text-xs text-[#64746E]">Children or Elderly</dt>
              <dd className="mt-0.5 font-medium text-[#17221E]">
                {household.hasChildren && household.hasElderly
                  ? 'Children & elderly members'
                  : household.hasChildren
                  ? 'Children present'
                  : household.hasElderly
                  ? 'Elderly members present'
                  : 'None selected'}
              </dd>
            </div>
            <div className="pt-3">
              <dt className="text-xs text-[#64746E]">Typical Transport</dt>
              <dd className="mt-0.5 font-medium text-[#17221E]">
                {household.transportMethod || 'Not selected'}
              </dd>
            </div>
            <div className="pt-3">
              <dt className="text-xs text-[#64746E]">Cooking Fuel / Method</dt>
              <dd className="mt-0.5 font-medium text-[#17221E]">
                {household.cookingMethod || 'Not selected'}
              </dd>
            </div>
            <div className="pt-3">
              <dt className="text-xs text-[#64746E]">Indoor Air Equipment</dt>
              <dd className="mt-1 text-xs text-[#2F3E38]">
                {household.indoorEquipment.length > 0 ? (
                  <ul className="space-y-1">
                    {household.indoorEquipment.map((eq) => (
                      <li key={eq}>· {eq}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-[#64746E]">None selected</span>
                )}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
