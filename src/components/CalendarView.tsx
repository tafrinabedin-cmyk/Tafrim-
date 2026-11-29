import { Bell, BellRing, CalendarDays } from 'lucide-react';
import { useState } from 'react';
import {
  RELEASE_CALENDAR,
  STORE_ITEMS,
  type StoreCategory,
  type StoreItem,
} from '../data/storeCatalog';
import { filterReleaseEvents } from '../utils/storeLogic';
import { AppArtwork } from './AppArtwork';

interface CalendarViewProps {
  reminderIds: string[];
  onToggleReminder: (releaseId: string) => void;
  onSelectApp: (item: StoreItem) => void;
}

export function CalendarView({
  reminderIds,
  onToggleReminder,
  onSelectApp,
}: CalendarViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | StoreCategory>('All');
  const visibleEvents = filterReleaseEvents(RELEASE_CALENDAR, categoryFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-cyan-300 text-xs font-semibold">
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
            <span>Release Schedule</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Game Release Calendar
          </h1>
          <p className="text-sm text-slate-400">
            Upcoming games, seasonal expansions, and creator studio updates.
          </p>
        </div>

        {/* Interactive filter control */}
        <div
          role="group"
          aria-label="Filter calendar by category"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#11182B] border border-slate-800 self-start"
        >
          {(['All', 'Games', 'Apps'] as const).map((option) => {
            const active = categoryFilter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setCategoryFilter(option)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        {visibleEvents.map((event) => {
          const relatedApp = STORE_ITEMS.find((item) => item.id === event.appId);
          const isReminded = reminderIds.includes(event.id);

          return (
            <article
              key={event.id}
              className="rounded-2xl bg-[#11182B] border border-slate-800/90 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-4">
                {relatedApp && <AppArtwork item={relatedApp} size="md" />}
                <div className="space-y-1.5">
                  <p className="font-mono text-xs text-cyan-300 tabular-nums">
                    {event.monthLabel} · {event.type} · {event.versionTag} · {event.category}
                  </p>
                  <h2 className="font-display text-lg font-bold text-white">
                    {event.title}
                  </h2>
                  <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                    {event.summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 self-start md:self-center">
                {relatedApp && (
                  <button
                    type="button"
                    onClick={() => onSelectApp(relatedApp)}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-700 text-slate-200 hover:text-white hover:border-slate-600 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    View App
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleReminder(event.id)}
                  aria-pressed={isReminded}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                    isReminded
                      ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                      : 'bg-[#151B31] border border-slate-700 text-slate-200 hover:border-cyan-400/50'
                  }`}
                >
                  {isReminded ? (
                    <>
                      <BellRing className="w-4 h-4" aria-hidden="true" />
                      <span>Reminder Set</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4" aria-hidden="true" />
                      <span>Remind Me</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
