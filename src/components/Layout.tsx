import React, { useState } from 'react';
import {
  Wind,
  LayoutDashboard,
  MessageSquareText,
  CalendarClock,
  Leaf,
  Home,
  Menu,
  X,
} from 'lucide-react';
import { formatUserLocation, hasConfiguredLocation } from '../data/mockData';
import { HouseholdProfile, PageId } from '../types/breathewise';

interface LayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  household: HouseholdProfile;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'assistant', label: 'AI Assistant', icon: MessageSquareText },
  { id: 'routine', label: 'Daily Routine', icon: CalendarClock },
  { id: 'impact', label: 'Impact Tracker', icon: Leaf },
  { id: 'profile', label: 'Household Profile', icon: Home },
];

export function Layout({ activePage, onNavigate, household, children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const activeNavLabel = NAV_ITEMS.find((item) => item.id === activePage)?.label ?? 'Dashboard';
  const locationLabel = formatUserLocation(household.location);
  const locationSet = hasConfiguredLocation(household.location);

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-[#17221E] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between bg-white border-r border-[#E2E8E5] lg:sticky lg:top-0 lg:h-screen"
      >
        <div className="p-6">
          <button
            type="button"
            onClick={() => handleSelectPage('dashboard')}
            className="flex items-center gap-3 text-left w-full rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#134E3A] text-white">
              <Wind className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-lg font-bold tracking-tight text-[#17221E] whitespace-nowrap">
                BreatheWise
              </span>
              <span className="block text-xs text-[#5E7069] whitespace-nowrap">
                India Air & Routine Prototype
              </span>
            </span>
          </button>

          <nav className="mt-8 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPage(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A] ${
                    isActive
                      ? 'bg-[#E8F3ED] text-[#134E3A] font-semibold'
                      : 'text-[#465650] hover:bg-[#F3F6F4] hover:text-[#17221E]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#134E3A]' : 'text-[#64746E]'}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Household Context Summary */}
        <div className="p-5 border-t border-[#E2E8E5]">
          <div className="text-xs text-[#64746E]">Household Location</div>
          <div
            className={`mt-1 text-sm font-medium truncate ${
              locationSet ? 'text-[#17221E]' : 'text-[#5E7069]'
            }`}
          >
            {locationLabel}
          </div>
          <div className="mt-1 text-xs text-[#5E7069] flex items-center gap-1.5 flex-wrap">
            {household.householdSize ? (
              <span className="tabular-nums">{household.householdSize} people</span>
            ) : (
              <span>Size not set</span>
            )}
            <span aria-hidden="true">·</span>
            <span>
              {household.hasChildren || household.hasElderly
                ? 'Sensitive group care'
                : 'Standard profile'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleSelectPage('profile')}
            className="mt-3 text-xs font-medium text-[#134E3A] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A] rounded"
          >
            {locationSet ? 'Edit household profile' : 'Configure household'}
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar (compact single row <= 56px) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-[#E2E8E5] px-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleSelectPage('dashboard')}
          className="flex items-center gap-2.5 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A] rounded-md"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#134E3A] text-white">
            <Wind className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-[#17221E] whitespace-nowrap">
            BreatheWise
          </span>
        </button>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-medium text-[#5E7069] whitespace-nowrap">
            {activeNavLabel}
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE4DF] bg-white text-[#17221E] hover:bg-[#F3F6F4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-14 bottom-0 z-40 bg-black/25 backdrop-blur-[1px]">
          <nav
            aria-label="Mobile Navigation"
            className="bg-white border-b border-[#E2E8E5] px-4 py-4 space-y-1 shadow-sm"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPage(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap min-h-[44px] ${
                    isActive
                      ? 'bg-[#E8F3ED] text-[#134E3A] font-semibold'
                      : 'text-[#465650] hover:bg-[#F3F6F4]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#134E3A]' : 'text-[#64746E]'}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <div className="pt-3 mt-3 border-t border-[#E2E8E5] px-3.5 text-xs text-[#5E7069]">
              Location: <span className="font-medium text-[#17221E]">{locationLabel}</span>
            </div>
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
