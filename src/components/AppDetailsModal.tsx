import { CheckCircle2, Download, Loader2, Play, Sparkles, Star, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { StoreItem } from '../data/storeCatalog';
import { fetchAppBrief } from '../utils/api';
import { AppArtwork } from './AppArtwork';
import { VoiceInputButton } from './VoiceInputButton';

interface AppDetailsModalProps {
  item: StoreItem;
  isInstalled: boolean;
  onInstall: (item: StoreItem) => void;
  onUninstall: (item: StoreItem) => void;
  onPlay?: (item: StoreItem) => void;
  onClose: () => void;
}

export function AppDetailsModal({
  item,
  isInstalled,
  onInstall,
  onUninstall,
  onPlay,
  onClose,
}: AppDetailsModalProps) {
  const [installingProgress, setInstallingProgress] = useState<number | null>(null);
  const [question, setQuestion] = useState('');
  const [brief, setBrief] = useState<string | null>(null);
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefError, setBriefError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleInstallClick = () => {
    if (isInstalled || installingProgress !== null) return;
    setInstallingProgress(18);

    const step1 = window.setTimeout(() => setInstallingProgress(64), 220);
    const step2 = window.setTimeout(() => {
      setInstallingProgress(100);
      onInstall(item);
      setInstallingProgress(null);
    }, 550);

    return () => {
      window.clearTimeout(step1);
      window.clearTimeout(step2);
    };
  };

  const requestAiBrief = async (customQuestion?: string) => {
    setBriefError(null);
    setBriefLoading(true);
    try {
      const answer = await fetchAppBrief({
        appId: item.id,
        question: customQuestion,
      });
      setBrief(answer);
    } catch (err) {
      setBriefError(err instanceof Error ? err.message : 'Unable to generate app summary.');
    } finally {
      setBriefLoading(false);
    }
  };

  const handleAskSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!question.trim()) {
      void requestAiBrief();
      return;
    }
    void requestAiBrief(question.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-details-title"
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0D1325] border border-slate-800 p-6 sm:p-8 space-y-6 shadow-2xl">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <AppArtwork item={item} size="lg" />
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-medium text-cyan-300">
                {item.category} · {item.developer}
              </p>
              <h2
                id="app-details-title"
                className="font-display text-2xl sm:text-3xl font-bold text-white truncate"
              >
                {item.name}
              </h2>
              <p className="font-mono text-xs text-slate-400 tabular-nums">
                v{item.version} · {item.size} ·{' '}
                {item.downloads.includes('install')
                  ? item.downloads
                  : `${item.downloads} downloads`}{' '}
                · {item.ageRating}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${item.name} details`}
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-white hover:bg-[#151B31] flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Key metrics & Primary Install CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-y border-slate-800/80">
          <div className="flex items-center gap-6 font-mono tabular-nums text-sm">
            <div>
              <p className="text-slate-400 text-xs font-sans">Rating</p>
              <p className="text-white font-semibold flex items-center gap-1 mt-0.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" aria-hidden="true" />
                {item.rating.toFixed(1)} / 5.0
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-xs font-sans">Package</p>
              <p className="text-white font-semibold mt-0.5">{item.size}</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs font-sans">License</p>
              <p className="text-cyan-300 font-semibold mt-0.5">{item.priceLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {item.url && onPlay && (
              <button
                type="button"
                onClick={() => onPlay(item)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-400 text-slate-950 font-semibold text-sm hover:bg-emerald-300 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Play</span>
              </button>
            )}

            {isInstalled ? (
              <>
                <span className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Installed
                </span>
                <button
                  type="button"
                  onClick={() => onUninstall(item)}
                  aria-label={`Uninstall ${item.name}`}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#151B31] border border-slate-700 text-slate-200 hover:text-rose-300 hover:border-rose-500/40 text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Uninstall</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleInstallClick}
                disabled={installingProgress !== null}
                className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-sm hover:bg-cyan-300 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-75"
              >
                {installingProgress !== null ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span className="font-mono tabular-nums">
                      Installing {installingProgress}%
                    </span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Install {item.name} · Free</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Screenshots Preview */}
        <div className="space-y-2.5">
          <h3 className="font-display text-base font-semibold text-white">Screenshots</h3>
          {item.screenshots && item.screenshots.length > 0 ? (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {item.screenshots.map((src, idx) => (
                <img
                  key={`${item.id}-shot-${idx}`}
                  src={src}
                  alt={`${item.name} screenshot ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="h-40 w-auto rounded-2xl object-cover border border-slate-800 shrink-0 bg-[#151B31]"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {item.highlights.slice(0, 3).map((highlight, idx) => (
                <div
                  key={highlight}
                  className="rounded-2xl bg-[#151B31] border border-slate-800/90 p-4 flex flex-col justify-between min-h-[112px]"
                  style={{
                    backgroundImage: `linear-gradient(145deg, ${item.accentFrom}28, #151B31 70%)`,
                  }}
                >
                  <span className="font-mono text-[11px] text-cyan-300 tabular-nums">
                    Preview 0{idx + 1}
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed mt-2">
                    {highlight}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Overview & Highlights */}
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-display text-base font-semibold text-white">About this app</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{item.longDescription}</p>
          </div>

          <div className="pt-1">
            <p className="text-xs font-semibold text-slate-400">
              Latest Update · v{item.version}
            </p>
            <p className="text-sm text-slate-200 mt-1">{item.whatsNew}</p>
          </div>
        </div>

        {/* Gemini App Advisor + Voice Q&A */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-cyan-300 text-sm font-semibold">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>AI App Advisor</span>
            </div>
            <button
              type="button"
              onClick={() => void requestAiBrief()}
              disabled={briefLoading}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 underline underline-offset-4 disabled:opacity-50"
            >
              Generate quick brief
            </button>
          </div>

          <form onSubmit={handleAskSubmit} className="flex flex-col sm:flex-row gap-2">
            <label htmlFor="app-advisor-question" className="sr-only">
              Ask a question about {item.name}
            </label>
            <input
              id="app-advisor-question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask about ${item.name} features, requirements, or modes...`}
              className="flex-1 min-h-[42px] rounded-xl bg-[#151B31] border border-slate-700/80 px-3.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            />
            <div className="flex items-center gap-2">
              <VoiceInputButton
                compact
                label="Ask by voice"
                onTranscript={(text) => {
                  setQuestion(text);
                  void requestAiBrief(text);
                }}
                onError={(msg) => setBriefError(msg)}
              />
              <button
                type="submit"
                disabled={briefLoading}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#151B31] border border-cyan-400/40 text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {briefLoading ? 'Loading...' : 'Ask'}
              </button>
            </div>
          </form>

          {briefError && (
            <p role="alert" className="text-xs text-rose-300">
              {briefError}
            </p>
          )}

          {brief && (
            <div className="rounded-xl bg-[#151B31] border border-slate-800 p-4 text-sm text-slate-200 whitespace-pre-line leading-relaxed">
              {brief}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
