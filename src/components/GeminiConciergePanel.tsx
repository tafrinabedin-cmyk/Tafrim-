import { Loader2, Send, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import type { StoreItem, StoreNavTab } from '../data/storeCatalog';
import { fetchStoreRecommendations, type AiRecommendationResponse } from '../utils/api';
import { AppArtwork } from './AppArtwork';
import { VoiceInputButton } from './VoiceInputButton';

interface GeminiConciergePanelProps {
  allItems: StoreItem[];
  activeTab: StoreNavTab;
  installedIds: string[];
  onSelectApp: (item: StoreItem) => void;
  onApplySearch: (query: string) => void;
  onClose: () => void;
}

const SUGGESTED_PROMPTS = [
  'Which racing game should I install first?',
  'Recommend apps for gaming creators and thumbnails',
  'What is coming up next on the release calendar?',
];

export function GeminiConciergePanel({
  allItems,
  activeTab,
  installedIds,
  onSelectApp,
  onApplySearch,
  onClose,
}: GeminiConciergePanelProps) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiRecommendationResponse | null>(null);

  const runQuery = async (textToRun: string) => {
    const trimmed = textToRun.trim();
    if (!trimmed) {
      setError('Type a question or use your microphone to ask the store assistant.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const response = await fetchStoreRecommendations({
        query: trimmed,
        installedIds,
        activeTab,
      });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach store assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void runQuery(prompt);
  };

  const recommendedItems =
    result?.recommendedIds
      .map((id) => allItems.find((item) => item.id === id))
      .filter((item): item is StoreItem => Boolean(item)) ?? [];

  return (
    <section
      aria-label="Store AI Assistant"
      className="rounded-2xl border border-cyan-500/25 bg-[#11182B] p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-cyan-300 text-xs font-semibold tracking-wide">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Store Concierge</span>
          </div>
          <h2 className="font-display text-lg font-bold text-white">
            Ask for game picks, creator tools, or release updates
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Store Concierge"
          className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-white hover:bg-[#151B31] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <label htmlFor="concierge-query-input" className="sr-only">
          Ask RGT Store Concierge
        </label>
        <input
          id="concierge-query-input"
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask by text or voice, e.g. 'Best open-world game for free'"
          className="flex-1 min-h-[44px] rounded-xl bg-[#151B31] border border-slate-700/70 px-4 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
        />
        <div className="flex items-center gap-2 shrink-0">
          <VoiceInputButton
            label="Speak"
            allowFileUpload
            onTranscript={(text) => {
              setPrompt(text);
              void runQuery(text);
            }}
            onError={(msg) => setError(msg)}
          />
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-sm hover:bg-cyan-300 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Thinking</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Ask</span>
              </>
            )}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        {SUGGESTED_PROMPTS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => {
              setPrompt(suggestion);
              void runQuery(suggestion);
            }}
            className="text-xs text-slate-300 hover:text-cyan-200 bg-[#151B31] hover:bg-[#1B2340] border border-slate-800 px-3 py-1.5 rounded-lg transition-colors text-left"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {result && (
        <div className="pt-3 border-t border-slate-800/80 space-y-4">
          <p className="text-sm text-slate-200 leading-relaxed">{result.reply}</p>

          {result.suggestedSearchQuery && (
            <button
              type="button"
              onClick={() => onApplySearch(result.suggestedSearchQuery)}
              className="text-xs font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
            >
              Filter catalog by &ldquo;{result.suggestedSearchQuery}&rdquo;
            </button>
          )}

          {recommendedItems.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recommendedItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectApp(item)}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#151B31] hover:bg-[#1B2340] border border-slate-800 text-left transition-colors"
                >
                  <AppArtwork item={item} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {item.category} · {item.priceLabel}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
