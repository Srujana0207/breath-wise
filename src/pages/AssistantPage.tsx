import React, { useState } from 'react';
import { Send, RotateCcw, MessageSquareText } from 'lucide-react';
import { NoticeBanner } from '../components/NoticeBanner';
import { PageHeader } from '../components/PageHeader';
import {
  EXAMPLE_PROMPTS,
  INITIAL_CHAT_MESSAGES,
  formatUserLocation,
  hasConfiguredLocation,
} from '../data/mockData';
import { AirQualityRecord, ChatMessage, HouseholdProfile } from '../types/breathewise';

interface AssistantPageProps {
  record: AirQualityRecord;
  household: HouseholdProfile;
}

function buildPrototypeReply(
  query: string,
  record: AirQualityRecord,
  household: HouseholdProfile
): { text: string; topicTag: string } {
  const normalized = query.toLowerCase();
  const locationText = hasConfiguredLocation(household.location)
    ? formatUserLocation(household.location)
    : 'your selected location';

  const exactExample = EXAMPLE_PROMPTS.find(
    (item) => item.question.toLowerCase() === normalized.trim()
  );
  if (exactExample) {
    return {
      text: exactExample.prototypeReply,
      topicTag: `DEMO RESPONSE · ${exactExample.category}`,
    };
  }

  if (
    normalized.includes('pm2.5') ||
    normalized.includes('pm10') ||
    normalized.includes('aqi') ||
    normalized.includes('cpcb') ||
    normalized.includes('smoke')
  ) {
    return {
      text: `Demo Prototype Response: Under the currently selected demonstration preset (${record.cpcbCategory} CPCB category, demo AQI ${record.aqi ?? 'N/A'}) for ${locationText}, simulated PM2.5 is ${record.pollutants.pm25.value ?? 'N/A'} µg/m³ and PM10 is ${record.pollutants.pm10.value ?? 'N/A'} µg/m³. In production, the Python backend will calculate validated CPCB AQI values from live stations.`,
      topicTag: 'DEMO RESPONSE · Air Pollution (Not Live)',
    };
  }

  if (
    normalized.includes('cook') ||
    normalized.includes('indoor') ||
    normalized.includes('stove') ||
    normalized.includes('lpg') ||
    normalized.includes('chimney') ||
    normalized.includes('window') ||
    normalized.includes('hepa') ||
    normalized.includes('purifier')
  ) {
    const cookingInfo = household.cookingMethod
      ? `"${household.cookingMethod}"`
      : 'your kitchen stove';
    const equipInfo =
      household.indoorEquipment.length > 0
        ? household.indoorEquipment.join(', ')
        : 'no indoor filtration equipment configured yet';

    return {
      text: `Demo Prototype Response: Your Household Profile lists ${cookingInfo} and ${equipInfo}. To help manage indoor air during cooking, turn on exhaust ventilation before high-heat tempering or frying, cover pots where possible, and only open street-facing windows when measured outdoor air quality is in Good or Satisfactory ranges.`,
      topicTag: 'DEMO RESPONSE · Indoor Air Quality',
    };
  }

  if (
    normalized.includes('commute') ||
    normalized.includes('walk') ||
    normalized.includes('bike') ||
    normalized.includes('metro') ||
    normalized.includes('bus') ||
    normalized.includes('routine') ||
    normalized.includes('morning') ||
    normalized.includes('children') ||
    normalized.includes('elderly')
  ) {
    const transportNote = household.transportMethod
      ? `your typical transport ("${household.transportMethod}")`
      : 'your daily commute';
    return {
      text: `Demo Prototype Response: Considering ${transportNote} in ${locationText}, choosing metro, rail, or bus trips lowers per-person tailpipe emissions, while routes set back from heavy traffic may help reduce direct roadside exhaust—though ambient pollution still depends on measured local conditions. ${
        household.hasChildren || household.hasElderly
          ? 'Since your profile includes children or elderly members, keep outdoor activity conditional on actual measured AQI once backend data is connected.'
          : 'You can customize household details on the Household Profile page.'
      }`,
      topicTag: 'DEMO RESPONSE · Daily Routines',
    };
  }

  return {
    text: `Demo Prototype Response: No live AI model is connected in this prototype yet, so this is a pre-authored simulation reply to "${query.trim()}". Under the selected demo preset (${record.cpcbCategory}) for ${locationText}, focus on running kitchen exhaust during cooking, checking measured outdoor air quality before ventilating, and reducing short motorized trips where practical.`,
    topicTag: 'DEMO RESPONSE · Prototype Output (Not Live)',
  };
}

export function AssistantPage({ record, household }: AssistantPageProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [inputValue, setInputValue] = useState('');

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: nowLabel,
    };

    const reply = buildPrototypeReply(trimmed, record, household);
    const assistantMsg: ChatMessage = {
      id: `assistant-${Date.now() + 1}`,
      sender: 'assistant',
      text: reply.text,
      timestamp: nowLabel,
      isPrototype: true,
      topicTag: reply.topicTag,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInputValue('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const handleReset = () => {
    setMessages(INITIAL_CHAT_MESSAGES);
    setInputValue('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Assistant"
        subtitle="Explore prototype guidance on Indian CPCB air quality, indoor cooking ventilation, and daily routines."
        action={
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DCE4DF] bg-white text-xs font-medium text-[#2F3E38] hover:bg-[#F3F6F4] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset conversation</span>
          </button>
        }
      />

      <NoticeBanner
        title="DEMO DATA — NOT LIVE AI"
        description="Responses below are clearly labelled prototype outputs from pre-authored guidance. Live AI reasoning and backend air-quality feeds are not connected yet."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chat Interface */}
        <section
          aria-label="Assistant Conversation"
          className="lg:col-span-8 bg-white border border-[#E2E8E5] rounded-xl flex flex-col overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-[#EDF1EF] flex items-center justify-between gap-3 bg-[#FAFBFB]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#17221E]">
              <MessageSquareText className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
              <span>BreatheWise Guidance Chat</span>
            </div>
            <span className="text-xs text-[#64746E]">
              Demo Preset: CPCB {record.cpcbCategory}
            </span>
          </div>

          {/* Messages List */}
          <div className="p-5 space-y-4 min-h-[360px] max-h-[480px] overflow-y-auto">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  {!isUser && msg.topicTag ? (
                    <div className="mb-1 text-[11px] font-semibold text-[#134E3A]">
                      {msg.topicTag}
                    </div>
                  ) : null}
                  <div
                    className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#134E3A] text-white'
                        : 'bg-[#F3F7F5] border border-[#DCE7E1] text-[#17221E]'
                    }`}
                  >
                    <p>{msg.text}</p>
                  </div>
                  <div className="mt-1 text-[11px] text-[#64746E] tabular-nums">
                    {isUser ? 'You' : 'Demo Output (Not Live)'} · {msg.timestamp}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-[#E2E8E5] bg-[#FAFBFB] flex items-center gap-3"
          >
            <label htmlFor="assistant-input" className="sr-only">
              Ask a question about air quality or daily routines
            </label>
            <input
              id="assistant-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about CPCB AQI, kitchen ventilation, or commute exposure..."
              className="flex-1 min-w-0 h-10 px-3.5 rounded-lg border border-[#D4DDD8] bg-white text-sm text-[#17221E] placeholder:text-[#7A8A84] focus:outline-none focus:ring-2 focus:ring-[#134E3A] focus:border-[#134E3A]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#134E3A] text-white text-sm font-medium hover:bg-[#0F3F2F] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#134E3A]"
            >
              <span>Send</span>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        </section>

        {/* Example Questions Panel */}
        <aside
          aria-label="Example Questions"
          className="lg:col-span-4 bg-white border border-[#E2E8E5] rounded-xl p-5 space-y-4"
        >
          <div>
            <h2 className="font-display text-base font-semibold text-[#17221E]">
              Example Questions
            </h2>
            <p className="mt-1 text-xs text-[#5E7069] leading-relaxed">
              Select any question to view a clearly labelled demo prototype response.
            </p>
          </div>

          <div className="space-y-2.5">
            {EXAMPLE_PROMPTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => sendMessage(item.question)}
                className="w-full text-left p-3.5 rounded-lg border border-[#E2E8E5] bg-[#FAFBFB] hover:bg-[#EDF6F1] hover:border-[#C5DDD0] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A]"
              >
                <div className="text-[11px] font-medium text-[#134E3A]">{item.category}</div>
                <div className="mt-1 text-xs font-medium text-[#17221E] leading-snug">
                  {item.question}
                </div>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
