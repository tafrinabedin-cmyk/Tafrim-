import { Bell, Check, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { StoreNavTab, StoreNotification } from '../data/storeCatalog';
import { BrandLogoMark } from './AppArtwork';

interface TopBarProps {
  activeTab: StoreNavTab;
  onSelectTab: (tab: StoreNavTab) => void;
  notifications: StoreNotification[];
  onMarkAllRead: () => void;
  onOpenAppFromNotification: (appId: string) => void;
}

const NAV_TABS: StoreNavTab[] = ['Home', 'Games', 'Apps', 'Calendar', 'Profile'];

export function TopBar({
  activeTab,
  onSelectTab,
  notifications,
  onMarkAllRead,
  onOpenAppFromNotification,
}: TopBarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!notifOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [notifOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#080B18]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('Home')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <BrandLogoMark className="w-8 h-8 md:w-9 md:h-9" />
          <span className="font-display text-lg md:text-xl font-bold tracking-tight text-white">
            RGT Store
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onSelectTab(tab)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded ${
                  isActive ? 'text-cyan-300' : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-cyan-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Notifications) */}
        <div className="relative shrink-0" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label={
              unreadCount > 0
                ? `Notifications (${unreadCount} unread)`
                : 'Notifications'
            }
            aria-expanded={notifOpen}
            className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-800 bg-[#11182B] text-slate-200 hover:text-white hover:border-slate-700 transition-colors flex items-center gap-2 text-sm font-medium whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Bell className="w-4 h-4 text-cyan-300" aria-hidden="true" />
            <span className="hidden sm:inline">Notifications</span>
            {unreadCount > 0 && (
              <span className="font-mono text-xs tabular-nums text-cyan-300">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              role="dialog"
              aria-label="Store notifications"
              className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-800 bg-[#11182B] shadow-2xl p-4 z-50"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h2 className="font-display text-sm font-semibold text-white">
                  Store Notifications
                </h2>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-xs text-cyan-300 hover:text-cyan-200 flex items-center gap-1 whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    aria-label="Close notifications"
                    className="p-1 text-slate-400 hover:text-white rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-2 max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-sm text-slate-400 py-4 text-center">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl p-3 border transition-colors ${
                        item.read
                          ? 'border-slate-800/70 bg-[#0D1323]'
                          : 'border-cyan-500/30 bg-[#151B31]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <span className="font-mono text-[11px] text-slate-400 shrink-0">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {item.body}
                      </p>
                      {item.appId && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onOpenAppFromNotification(item.appId!);
                          }}
                          className="mt-2 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                        >
                          View in store
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
