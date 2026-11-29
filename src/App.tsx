import { useEffect, useMemo, useState } from 'react';
import { AddAppModal } from './components/AddAppModal';
import { AppDetailsModal } from './components/AppDetailsModal';
import { CalendarView } from './components/CalendarView';
import { GamePlayerModal } from './components/GamePlayerModal';
import { GeminiConciergePanel } from './components/GeminiConciergePanel';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ProfileView, type UserReviewNote } from './components/ProfileView';
import { StoreCatalogView } from './components/StoreCatalogView';
import { TopBar } from './components/TopBar';
import {
  INITIAL_NOTIFICATIONS,
  RELEASE_CALENDAR,
  STORE_ITEMS,
  type StoreItem,
  type StoreNavTab,
  type StoreNotification,
} from './data/storeCatalog';
import { fetchPublishedApps, recordAppInstall } from './utils/api';
import { copyTextToClipboard } from './utils/clipboard';
import {
  addIdToList,
  buildProfileLink,
  cleanVoiceTranscript,
  filterStoreItems,
  parseProfileUsernameFromLocation,
  removeIdFromList,
  resolveProfileUsername,
  sortStoreItems,
  toggleIdInList,
  type SortOrder,
} from './utils/storeLogic';

interface PersistedStoreState {
  installedIds: string[];
  reminderIds: string[];
  profileName: string;
  username: string;
  signedIn: boolean;
  reviews: UserReviewNote[];
}

const STORAGE_KEY = 'rgt_store_state_v1';

function loadInitialState(): PersistedStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        installedIds: [],
        reminderIds: [],
        profileName: 'RGT Store User',
        username: 'tafrim',
        signedIn: false,
        reviews: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedStoreState>;
    return {
      installedIds: Array.isArray(parsed.installedIds) ? parsed.installedIds : [],
      reminderIds: Array.isArray(parsed.reminderIds) ? parsed.reminderIds : [],
      profileName: typeof parsed.profileName === 'string' ? parsed.profileName : 'RGT Store User',
      username:
        typeof parsed.username === 'string' && parsed.username.trim().length > 0
          ? resolveProfileUsername(parsed.username)
          : 'tafrim',
      signedIn: Boolean(parsed.signedIn),
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    };
  } catch {
    return {
      installedIds: [],
      reminderIds: [],
      profileName: 'RGT Store User',
      username: 'tafrim',
      signedIn: false,
      reviews: [],
    };
  }
}

export default function App() {
  const initialSharedHandle = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return parseProfileUsernameFromLocation(window.location.pathname, window.location.search);
  }, []);

  const [persisted, setPersisted] = useState<PersistedStoreState>(() => loadInitialState());
  const [publishedApps, setPublishedApps] = useState<StoreItem[]>([]);
  const [activeTab, setActiveTab] = useState<StoreNavTab>(
    initialSharedHandle ? 'Profile' : 'Home',
  );
  const [viewedUsername, setViewedUsername] = useState<string | null>(initialSharedHandle);
  const [searchText, setSearchText] = useState('');
  const [sortBy, setSortBy] = useState<SortOrder>('featured');
  const [selectedApp, setSelectedApp] = useState<StoreItem | null>(null);
  const [playingApp, setPlayingApp] = useState<StoreItem | null>(null);
  const [addAppOpen, setAddAppOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<StoreNotification[]>(INITIAL_NOTIFICATIONS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchPublishedApps()
      .then((items) => setPublishedApps(items))
      .catch(() => {
        // Keep core catalog available if published list fails to fetch
      });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore quota errors in restricted browsing contexts
    }
  }, [persisted]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const allItems = useMemo(() => [...publishedApps, ...STORE_ITEMS], [publishedApps]);

  const visibleCatalogItems = useMemo(() => {
    const filtered = filterStoreItems(allItems, activeTab, searchText);
    return sortStoreItems(filtered, sortBy);
  }, [allItems, activeTab, searchText, sortBy]);

  const handleSelectTab = (tab: StoreNavTab) => {
    setActiveTab(tab);
    setSearchText('');
  };

  const handleInstallApp = (item: StoreItem) => {
    const alreadyInstalled = persisted.installedIds.includes(item.id);
    setPersisted((prev) => ({
      ...prev,
      installedIds: addIdToList(prev.installedIds, item.id),
    }));

    if (!alreadyInstalled && item.isPublished) {
      void recordAppInstall(item.id).then((updated) => {
        if (!updated) return;
        setPublishedApps((prev) =>
          prev.map((entry) => (entry.id === updated.id ? updated : entry)),
        );
        setSelectedApp((curr) => (curr && curr.id === updated.id ? updated : curr));
      });
    }

    setNotifications((prev) => [
      {
        id: `notif-install-${Date.now()}`,
        title: `${item.name} installed`,
        body: `v${item.version} (${item.size}) is now in your RGT Store library.`,
        timestamp: 'Just now',
        appId: item.id,
        read: false,
      },
      ...prev,
    ]);
    setToastMessage(`${item.name} installed to your library.`);
  };

  const handleUninstallApp = (item: StoreItem) => {
    setPersisted((prev) => ({
      ...prev,
      installedIds: removeIdFromList(prev.installedIds, item.id),
    }));
    setToastMessage(`${item.name} removed from your library.`);
  };

  const handleToggleReminder = (releaseId: string) => {
    const event = RELEASE_CALENDAR.find((ev) => ev.id === releaseId);
    const alreadySet = persisted.reminderIds.includes(releaseId);
    setPersisted((prev) => ({
      ...prev,
      reminderIds: toggleIdInList(prev.reminderIds, releaseId),
    }));
    if (event) {
      setToastMessage(
        alreadySet
          ? `Reminder removed for ${event.title}.`
          : `Reminder set for ${event.title} (${event.monthLabel}).`,
      );
      if (!alreadySet) {
        setNotifications((prev) => [
          {
            id: `notif-rem-${Date.now()}`,
            title: `Reminder set: ${event.title}`,
            body: `Scheduled for ${event.monthLabel}.`,
            timestamp: 'Just now',
            appId: event.appId,
            read: false,
          },
          ...prev,
        ]);
      }
    }
  };

  const handleOpenAppFromNotification = (appId: string) => {
    const match = allItems.find((item) => item.id === appId);
    if (match) {
      setSelectedApp(match);
    }
  };

  const handlePublishedApp = (created: StoreItem) => {
    setPublishedApps((prev) => [created, ...prev]);
    setAddAppOpen(false);
    setActiveTab('Home');
    setToastMessage(`${created.name} published successfully!`);
    setNotifications((prev) => [
      {
        id: `notif-pub-${Date.now()}`,
        title: `${created.name} published`,
        body: `Your ${created.category.toLowerCase()} listing is now live in the store.`,
        timestamp: 'Just now',
        appId: created.id,
        read: false,
      },
      ...prev,
    ]);
  };

  return (
    <div className="min-h-screen bg-[#080B18] text-slate-100 flex flex-col pb-20 md:pb-8">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((entry) => ({ ...entry, read: true })))
        }
        onOpenAppFromNotification={handleOpenAppFromNotification}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {(activeTab === 'Home' || activeTab === 'Games' || activeTab === 'Apps') && (
          <StoreCatalogView
            activeTab={activeTab}
            items={visibleCatalogItems}
            allItems={allItems}
            searchText={searchText}
            onSearchChange={setSearchText}
            sortBy={sortBy}
            onSortChange={setSortBy}
            installedIds={persisted.installedIds}
            onSelectApp={(item) => setSelectedApp(item)}
            conciergeOpen={conciergeOpen}
            onOpenConcierge={() => setConciergeOpen((prev) => !prev)}
            onVoiceError={(msg) => setVoiceError(msg)}
            voiceError={voiceError}
            onClearVoiceError={() => setVoiceError(null)}
            conciergePanel={
              conciergeOpen ? (
                <GeminiConciergePanel
                  allItems={allItems}
                  activeTab={activeTab}
                  installedIds={persisted.installedIds}
                  onSelectApp={(item) => setSelectedApp(item)}
                  onApplySearch={(query) => {
                    setSearchText(cleanVoiceTranscript(query));
                    setActiveTab('Home');
                  }}
                  onClose={() => setConciergeOpen(false)}
                />
              ) : null
            }
          />
        )}

        {activeTab === 'Calendar' && (
          <CalendarView
            reminderIds={persisted.reminderIds}
            onToggleReminder={handleToggleReminder}
            onSelectApp={(item) => setSelectedApp(item)}
          />
        )}

        {activeTab === 'Profile' && (
          <ProfileView
            allItems={allItems}
            profileName={persisted.profileName}
            username={persisted.username}
            viewedUsername={viewedUsername}
            signedIn={persisted.signedIn}
            onSignIn={(name) => {
              setPersisted((prev) => ({
                ...prev,
                profileName: name,
                signedIn: true,
              }));
              setToastMessage(`Signed in as ${name}.`);
            }}
            onSignOut={() => {
              setPersisted((prev) => ({
                ...prev,
                signedIn: false,
              }));
              setToastMessage('Signed out of RGT Store.');
            }}
            onUpdateUsername={(rawHandle) => {
              setPersisted((prev) => ({
                ...prev,
                username: resolveProfileUsername(rawHandle, prev.username),
              }));
            }}
            onClearViewedUsername={() => {
              setViewedUsername(null);
              if (typeof window !== 'undefined' && window.location.pathname !== '/') {
                window.history.replaceState({}, '', '/');
              }
            }}
            onCopyProfileLink={async (targetHandle) => {
              const origin =
                typeof window !== 'undefined' ? window.location.origin : 'https://rgt.store';
              const link = buildProfileLink(origin, targetHandle);
              const ok = await copyTextToClipboard(link);
              if (ok) {
                setToastMessage(`Profile link copied: ${link}`);
              } else {
                setToastMessage(`Unable to copy automatically. Link: ${link}`);
              }
              return ok;
            }}
            installedIds={persisted.installedIds}
            reminderIds={persisted.reminderIds}
            onSelectApp={(item) => setSelectedApp(item)}
            onPlayApp={(item) => setPlayingApp(item)}
            onUninstall={handleUninstallApp}
            onOpenAddApp={() => setAddAppOpen(true)}
            reviews={persisted.reviews}
            onAddReview={(review) => {
              setPersisted((prev) => ({
                ...prev,
                reviews: [review, ...prev.reviews],
              }));
              setToastMessage(`Saved note for ${review.appName}.`);
            }}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-800/70 mt-auto">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5 flex items-center justify-between text-xs text-slate-500">
          <span>RGT Store · Digital Games &amp; Creator Apps</span>
          <span>
            {allItems.length} catalog titles · {RELEASE_CALENDAR.length} scheduled releases
          </span>
        </div>
      </footer>

      <MobileBottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      {selectedApp && (
        <AppDetailsModal
          item={selectedApp}
          isInstalled={persisted.installedIds.includes(selectedApp.id)}
          onInstall={handleInstallApp}
          onUninstall={handleUninstallApp}
          onPlay={(item) => {
            setSelectedApp(null);
            setPlayingApp(item);
          }}
          onClose={() => setSelectedApp(null)}
        />
      )}

      {addAppOpen && (
        <AddAppModal
          developerName={persisted.signedIn ? persisted.profileName : 'RGT Creator'}
          onPublished={handlePublishedApp}
          onClose={() => setAddAppOpen(false)}
        />
      )}

      {playingApp && (
        <GamePlayerModal
          item={playingApp}
          onClose={() => setPlayingApp(null)}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 rounded-xl bg-[#151B31]/95 backdrop-blur-md border border-cyan-400/40 px-4 py-3 text-sm text-white shadow-2xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
