import { ImagePlus, Loader2, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { StoreCategory, StoreItem } from '../data/storeCatalog';
import { publishApp } from '../utils/api';
import { validatePublishForm } from '../utils/storeLogic';

interface AddAppModalProps {
  developerName: string;
  onPublished: (item: StoreItem) => void;
  onClose: () => void;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export function AddAppModal({ developerName, onPublished, onClose }: AddAppModalProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<StoreCategory>('Games');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const screenshotsInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleLogoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setLogoUrl(dataUrl);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load logo image.');
    }
  };

  const handleScreenshotsChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, 8);
    event.target.value = '';
    if (files.length === 0) return;
    try {
      const loaded = await Promise.all(files.map(readFileAsDataUrl));
      setScreenshots((prev) => [...prev, ...loaded].slice(0, 8));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load screenshot images.');
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validationError = validatePublishForm({
      name,
      url,
      description,
      logoUrl,
      screenshots,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const created = await publishApp({
        name: name.trim(),
        url: url.trim(),
        description: description.trim(),
        category,
        developer: developerName,
        logoUrl,
        screenshots,
      });
      onPublished(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish app.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-app-title"
    >
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0D1325] border border-slate-800 p-6 sm:p-8 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cyan-300">Creator Publishing</p>
            <h2 id="add-app-title" className="font-display text-2xl font-bold text-white mt-0.5">
              Add App
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add App form"
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-white hover:bg-[#151B31] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="publish-app-name" className="block text-xs font-medium text-slate-300">
                Game Name
              </label>
              <input
                id="publish-app-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. Orbit Drift"
                className="w-full min-h-[44px] rounded-xl bg-[#151B31] border border-slate-700/80 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="publish-app-category" className="block text-xs font-medium text-slate-300">
                Category
              </label>
              <select
                id="publish-app-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as StoreCategory);
                  if (error) setError(null);
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#151B31] border border-slate-700/80 px-3 text-sm text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="Games">Games</option>
                <option value="Apps">Apps</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="publish-app-url" className="block text-xs font-medium text-slate-300">
              Game URL (HTTPS)
            </label>
            <input
              id="publish-app-url"
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder="https://example.com/orbit-drift"
              className="w-full min-h-[44px] rounded-xl bg-[#151B31] border border-slate-700/80 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="publish-app-desc" className="block text-xs font-medium text-slate-300">
              Description
            </label>
            <textarea
              id="publish-app-desc"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Describe gameplay, controls, and features..."
              className="w-full rounded-xl bg-[#151B31] border border-slate-700/80 p-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Upload Game Logo */}
          <div className="space-y-2">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              className="hidden"
              aria-label="Upload Game Logo file"
            />
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-700 bg-[#151B31] text-slate-200 hover:border-cyan-400/60 hover:text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Upload className="w-4 h-4 text-cyan-300" aria-hidden="true" />
                <span>Upload Game Logo</span>
              </button>
              {logoUrl && (
                <div className="flex items-center gap-2">
                  <img
                    src={logoUrl}
                    alt="Uploaded game logo preview"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => setLogoUrl('')}
                    aria-label="Remove uploaded logo"
                    className="p-1.5 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Upload Screenshots */}
          <div className="space-y-2">
            <input
              ref={screenshotsInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleScreenshotsChange}
              className="hidden"
              aria-label="Upload Screenshots files"
            />
            <button
              type="button"
              onClick={() => screenshotsInputRef.current?.click()}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-700 bg-[#151B31] text-slate-200 hover:border-cyan-400/60 hover:text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <ImagePlus className="w-4 h-4 text-cyan-300" aria-hidden="true" />
              <span>Upload Screenshots ({screenshots.length}/8)</span>
            </button>

            {screenshots.length > 0 && (
              <div className="flex items-center gap-2.5 overflow-x-auto py-1">
                {screenshots.map((src, idx) => (
                  <div key={`${idx}-${src.slice(0, 24)}`} className="relative shrink-0">
                    <img
                      src={src}
                      alt={`Screenshot preview ${idx + 1}`}
                      className="w-24 h-16 rounded-xl object-cover border border-slate-700"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setScreenshots((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove screenshot ${idx + 1}`}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-900 border border-slate-700 text-slate-200 hover:text-rose-300 flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-sm hover:bg-cyan-300 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Publishing...</span>
              </>
            ) : (
              <span>Publish App</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
