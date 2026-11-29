import { Download, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useRef } from 'react';
import { buildProfileLink } from '../utils/storeLogic';

interface ProfileQRCodeProps {
  userId?: string | null;
}

export function ProfileQRCode({ userId }: ProfileQRCodeProps) {
  const qrWrapperRef = useRef<HTMLDivElement>(null);

  if (!userId || !userId.trim()) {
    return (
      <section className="rounded-2xl bg-[#11182B] border border-slate-800/90 p-6">
        <p className="text-sm text-slate-400">Profile not found</p>
      </section>
    );
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://rgt.store';
  const profileUrl = buildProfileLink(origin, userId);

  const handleDownloadSvg = () => {
    const svg = qrWrapperRef.current?.querySelector('svg');
    if (!svg) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `rgt-profile-${userId.trim()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
  };

  return (
    <section
      aria-labelledby="profile-qr-heading"
      className="rounded-2xl bg-[#11182B] border border-slate-800/90 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div className="space-y-3 min-w-0 flex-1">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#151B31] border border-cyan-400/30 flex items-center justify-center shrink-0">
            <QrCode className="w-4 h-4 text-cyan-300" aria-hidden="true" />
          </div>
          <div>
            <h2 id="profile-qr-heading" className="font-display text-lg font-bold text-white">
              My RGT Profile QR
            </h2>
            <p className="text-sm text-slate-400">
              Scan this QR code to visit my profile
            </p>
          </div>
        </div>

        <p className="font-mono text-xs text-cyan-200 bg-[#151B31] border border-slate-800 rounded-xl px-3.5 py-2.5 break-all">
          {profileUrl}
        </p>

        <div>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-700 text-slate-200 hover:border-cyan-400/50 hover:text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
            <span>Download QR SVG</span>
          </button>
        </div>
      </div>

      <div
        ref={qrWrapperRef}
        data-testid="profile-qr-code"
        className="self-center md:self-auto bg-white p-3 rounded-2xl shadow-lg shrink-0"
      >
        <QRCodeSVG
          value={profileUrl}
          size={220}
          level="H"
          includeMargin={true}
        />
      </div>
    </section>
  );
}
