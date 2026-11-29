import { ExternalLink, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { StoreItem } from '../data/storeCatalog';

interface GamePlayerModalProps {
  item: StoreItem;
  onClose: () => void;
}

export function GamePlayerModal({ item, onClose }: GamePlayerModalProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    setIframeLoaded(false);
  }, [item.url]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!item.url) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-player-title"
    >
      <div className="w-full max-w-5xl h-[85vh] rounded-3xl bg-[#0D1325] border border-slate-800 flex flex-col overflow-hidden shadow-2xl">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 id="game-player-title" className="font-display text-base font-bold text-white truncate">
              {item.name}
            </h2>
            <p className="font-mono text-xs text-slate-400 truncate">{item.url}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-700 text-xs font-semibold text-cyan-200 hover:border-cyan-400/50 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Open External</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${item.name} player`}
              className="min-h-[38px] min-w-[38px] rounded-xl text-slate-400 hover:text-white hover:bg-[#151B31] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#080B18] relative">
          {!iframeLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-300 pointer-events-none px-6 text-center">
              <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" aria-hidden="true" />
              <p className="text-sm font-medium">Loading {item.name}...</p>
              <p className="text-xs text-slate-400 max-w-md">
                If the viewport stays blank, the host may restrict embedded frames — use Open External above.
              </p>
            </div>
          )}
          <iframe
            src={item.url}
            title={`${item.name} game viewport`}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            onLoad={() => setIframeLoaded(true)}
            className="w-full h-full border-0 relative z-10"
          />
        </div>

        <div className="px-5 py-2.5 border-t border-slate-800/80 bg-[#0B1020] flex items-center justify-between gap-3 text-xs text-slate-400">
          <span>In-app web viewport · Press Esc to close</span>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 hover:text-cyan-200 font-medium whitespace-nowrap"
          >
            Not loading? Open in new tab
          </a>
        </div>
      </div>
    </div>
  );
}
