import type { ReactNode } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Search, Sparkles, Star, X } from 'lucide-react';
import type { StoreItem, StoreNavTab } from '../data/storeCatalog';
import { RGT_LOGO_PATH } from '../data/storeCatalog';
import type { SortOrder } from '../utils/storeLogic';
import { AppArtwork } from './AppArtwork';
import { VoiceInputButton } from './VoiceInputButton';

interface StoreCatalogViewProps {
  activeTab: StoreNavTab;
  items: StoreItem[];
  allItems: StoreItem[];
  searchText: string;
  onSearchChange: (value: string) => void;
  sortBy: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  installedIds: string[];
  onSelectApp: (item: StoreItem) => void;
  onOpenConcierge: () => void;
  conciergeOpen: boolean;
  onVoiceError: (message: string) => void;
  voiceError: string | null;
  onClearVoiceError: () => void;
  conciergePanel?: ReactNode;
}

export function StoreCatalogView({
  activeTab,
  items,
  allItems,
  searchText,
  onSearchChange,
  sortBy,
  onSortChange,
  installedIds,
  onSelectApp,
  onOpenConcierge,
  conciergeOpen,
  onVoiceError,
  voiceError,
  onClearVoiceError,
  conciergePanel,
}: StoreCatalogViewProps) {
  const featuredItem = allItems.find((item) => item.id === 'rgt') ?? allItems[0];
  const sectionHeading = activeTab === 'Home' ? 'Featured Apps & Games' : activeTab;

  return (
    <div className="space-y-8">
      {/* Search + Voice Transcription + Store Concierge Toolbar */}
      <section aria-label="Search and store tools" className="space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
          <div className="relative flex-1 flex items-center bg-[#151B31] border border-slate-800/90 rounded-2xl focus-within:border-cyan-400 transition-colors">
            <Search
              className="w-5 h-5 text-slate-400 ml-4 shrink-0"
              aria-hidden="true"
            />
            <label htmlFor="store-search-input" className="sr-only">
              Search apps and games
            </label>
            <input
              id="store-search-input"
              type="search"
              value={searchText}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search apps and games..."
              className="w-full min-h-[48px] bg-transparent px-3 text-sm sm:text-base text-white placeholder:text-slate-400 focus:outline-none"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="min-h-[40px] min-w-[40px] mr-1 flex items-center justify-center text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <VoiceInputButton
              label="Voice Search"
              allowFileUpload
              onTranscript={(text) => {
                onClearVoiceError();
                onSearchChange(text);
              }}
              onError={onVoiceError}
            />

            <button
              type="button"
              onClick={onOpenConcierge}
              aria-expanded={conciergeOpen}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                conciergeOpen
                  ? 'bg-cyan-400 border border-cyan-400 text-slate-950 hover:bg-cyan-300'
                  : 'bg-[#11182B] border border-slate-700/80 text-cyan-200 hover:border-cyan-400/60'
              }`}
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Store Assistant</span>
            </button>
          </div>
        </div>

        {voiceError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2.5 text-sm text-rose-200"
          >
            <span>{voiceError}</span>
            <button
              type="button"
              onClick={onClearVoiceError}
              aria-label="Dismiss voice error"
              className="p-1 text-rose-200 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {conciergePanel}

      {/* Hero Showcase Banner (Home tab, matching Flutter gradient hero + RGT emblem) */}
      {activeTab === 'Home' && featuredItem && (
        <section
          aria-label="Featured spotlight"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#102C75] via-[#2C1F8E] to-[#5B13A8] p-6 sm:p-8 lg:p-10 border border-white/10"
        >
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <p className="text-xs font-semibold tracking-wider text-cyan-200">
                Featured Release · RGT Interactive
              </p>
              <h1
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                RGT GAMING
              </h1>
              <p className="text-base sm:text-lg text-slate-100/90 leading-relaxed">
                Discover your next adventure in Reckless Grid Territory — seamless open-world street racing and co-op contracts.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectApp(featuredItem)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-sm hover:bg-cyan-300 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>
                    {installedIds.includes(featuredItem.id)
                      ? 'View Installed Game'
                      : 'Explore RGT'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="font-mono text-xs sm:text-sm font-semibold text-cyan-200 tabular-nums">
                  RGT · FREE · 4.9 ★
                </span>
              </div>
            </div>

            <div className="shrink-0 self-center md:self-auto">
              <img
                src={RGT_LOGO_PATH}
                alt="RGT Store featured emblem"
                referrerPolicy="no-referrer"
                className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl object-cover border border-white/20 shadow-2xl"
              />
            </div>
          </div>
        </section>
      )}

      {/* Catalog Section Header & Sort Control */}
      <section aria-label={sectionHeading} className="space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              {sectionHeading}
            </h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="catalog-sort" className="text-xs text-slate-400">
              Sort by
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOrder)}
              className="min-h-[40px] rounded-xl bg-[#11182B] border border-slate-800 px-3 text-xs font-medium text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="featured">Featured</option>
              <option value="rating">Top Rated</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Empty State */}
        {items.length === 0 ? (
          <div className="rounded-2xl border border-slate-800/80 bg-[#11182B] p-10 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-white">
              No matching apps or games
            </p>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Nothing in {activeTab} matched &ldquo;{searchText}&rdquo;. Clear the search filter or ask the Store Assistant for suggestions.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 text-sm font-semibold hover:bg-cyan-300 transition-colors"
              >
                Reset Search
              </button>
              <button
                type="button"
                onClick={onOpenConcierge}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-700 text-slate-200 text-sm font-medium hover:text-white"
              >
                Ask Store Assistant
              </button>
            </div>
          </div>
        ) : (
          <div
            data-testid="catalog-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
          >
            {items.map((item) => {
              const isInstalled = installedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectApp(item)}
                  className="group text-left rounded-2xl bg-[#11182B] hover:bg-[#151D33] border border-slate-800/90 hover:border-cyan-400/40 p-5 transition-all duration-150 hover:-translate-y-0.5 flex flex-col justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <div className="flex items-start gap-4">
                    <AppArtwork item={item} size="md" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-white truncate">
                          {item.name}
                        </h3>
                        <ChevronRight
                          className="w-4 h-4 text-slate-500 group-hover:text-cyan-300 transition-colors shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="text-xs text-slate-400 truncate">
                        {item.category} · {item.developer}
                      </p>
                      <p className="text-sm text-slate-300 line-clamp-2 pt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/70 flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-slate-200">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
                        {item.rating.toFixed(1)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.size}</span>
                    </div>

                    {isInstalled ? (
                      <span className="inline-flex items-center gap-1 text-cyan-300 font-sans font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Installed
                      </span>
                    ) : (
                      <span className="text-slate-200 font-sans font-semibold">
                        {item.priceLabel}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
