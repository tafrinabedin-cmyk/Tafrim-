import { useState } from 'react';
import { Car, Gamepad2, Gauge, Grid2x2, Palette } from 'lucide-react';
import { RGT_LOGO_PATH, type StoreItem } from '../data/storeCatalog';

interface AppArtworkProps {
  item: StoreItem;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogoMark({ className = 'w-9 h-9' }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} rounded-xl bg-gradient-to-br from-[#102C75] to-[#5B13A8] flex items-center justify-center border border-cyan-400/30`}
        aria-hidden="true"
      >
        <Gamepad2 className="w-5 h-5 text-cyan-300" />
      </div>
    );
  }

  return (
    <img
      src={RGT_LOGO_PATH}
      alt="RGT Store emblem"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-xl object-cover shrink-0 shadow-sm`}
    />
  );
}

export function AppArtwork({ item, size = 'md' }: AppArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-12 h-12 rounded-xl'
      : size === 'lg'
        ? 'w-24 h-24 rounded-2xl'
        : 'w-14 h-14 rounded-2xl';

  if (item.logoUrl && !imgFailed) {
    return (
      <img
        src={item.logoUrl}
        alt={`${item.name} logo`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${dims} object-cover shrink-0 border border-slate-700/60 bg-[#080B18]`}
      />
    );
  }

  if (item.iconKey === 'rgt' && !imgFailed) {
    return (
      <img
        src={RGT_LOGO_PATH}
        alt={`${item.name} icon`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${dims} object-cover shrink-0 border border-slate-700/60 bg-[#080B18]`}
      />
    );
  }

  const iconSize = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-10 h-10' : 'w-6 h-6';

  const IconComponent =
    item.iconKey === 'rgt'
      ? Car
      : item.iconKey === 'tafrim'
        ? Gamepad2
        : item.iconKey === 'photoshop'
          ? Palette
          : item.iconKey === 'asphalt8'
            ? Gauge
            : Grid2x2;

  return (
    <div
      className={`${dims} relative overflow-hidden shrink-0 flex items-center justify-center border border-white/10`}
      style={{
        background: `linear-gradient(135deg, ${item.accentFrom}, ${item.accentTo})`,
      }}
    >
      {item.iconKey === 'minecraft' && (
        <svg
          viewBox="0 0 64 64"
          className="absolute inset-0 w-full h-full opacity-25"
          aria-hidden="true"
        >
          <rect x="0" y="0" width="32" height="32" fill="#4ADE80" />
          <rect x="32" y="32" width="32" height="32" fill="#22C55E" />
          <rect x="16" y="16" width="32" height="32" fill="#14532D" />
        </svg>
      )}
      {item.iconKey === 'asphalt8' && (
        <svg
          viewBox="0 0 64 64"
          className="absolute inset-0 w-full h-full opacity-25"
          aria-hidden="true"
        >
          <path d="M8 54 L28 10 L36 10 L56 54" stroke="#F8FAFC" strokeWidth="3" fill="none" />
          <line x1="32" y1="16" x2="32" y2="54" stroke="#FACC15" strokeWidth="2" strokeDasharray="4 4" />
        </svg>
      )}
      {item.iconKey === 'photoshop' && (
        <span
          className="relative font-display font-bold text-white tracking-tight select-none"
          style={{ fontSize: size === 'lg' ? '2rem' : size === 'sm' ? '1rem' : '1.25rem' }}
        >
          Ps
        </span>
      )}
      {item.iconKey !== 'photoshop' && (
        <IconComponent className={`${iconSize} relative text-white`} aria-hidden="true" />
      )}
    </div>
  );
}
