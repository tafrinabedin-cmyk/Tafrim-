import { Check, CheckCircle2, Link2, LogIn, LogOut, Play, PlusSquare, Sparkles, Trash2, User } from 'lucide-react';
import { useState } from 'react';
import { RELEASE_CALENDAR, type StoreItem } from '../data/storeCatalog';
import { polishVoiceReview } from '../utils/api';
import { buildProfileLink, resolveProfileUsername } from '../utils/storeLogic';
import { AppArtwork } from './AppArtwork';
import { ProfileQRCode } from './ProfileQRCode';
import { VoiceInputButton } from './VoiceInputButton';

export interface UserReviewNote {
  id: string;
  appId: string;
  appName: string;
  text: string;
  createdAt: string;
}

interface ProfileViewProps {
  allItems: StoreItem[];
  profileName: string;
  username: string;
  viewedUsername: string | null;
  signedIn: boolean;
  onSignIn: (name: string) => void;
  onSignOut: () => void;
  onUpdateUsername: (username: string) => void;
  onClearViewedUsername: () => void;
  onCopyProfileLink: (username: string) => Promise<boolean>;
  installedIds: string[];
  reminderIds: string[];
  onSelectApp: (item: StoreItem) => void;
  onPlayApp: (item: StoreItem) => void;
  onUninstall: (item: StoreItem) => void;
  onOpenAddApp: () => void;
  reviews: UserReviewNote[];
  onAddReview: (review: UserReviewNote) => void;
}

export function ProfileView({
  allItems,
  profileName,
  username,
  viewedUsername,
  signedIn,
  onSignIn,
  onSignOut,
  onUpdateUsername,
  onClearViewedUsername,
  onCopyProfileLink,
  installedIds,
  reminderIds,
  onSelectApp,
  onPlayApp,
  onUninstall,
  onOpenAddApp,
  reviews,
  onAddReview,
}: ProfileViewProps) {
  const [nameInput, setNameInput] = useState(profileName || 'RGT Store User');
  const [handleInput, setHandleInput] = useState(username || 'tafrim');
  const [copied, setCopied] = useState(false);
  const [selectedReviewAppId, setSelectedReviewAppId] = useState(allItems[0]?.id ?? 'rgt');
  const [draftNote, setDraftNote] = useState('');
  const [polishing, setPolishing] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  const activeHandle = resolveProfileUsername(viewedUsername ?? handleInput);
  const profileLink =
    typeof window !== 'undefined'
      ? buildProfileLink(window.location.origin, activeHandle)
      : `/profile/${activeHandle}`;

  const installedItems = allItems.filter((item) => installedIds.includes(item.id));
  const savedReleases = RELEASE_CALENDAR.filter((ev) => reminderIds.includes(ev.id));

  const handleSignInSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) return;
    onSignIn(cleaned);
  };

  const handleCopyLinkClick = async () => {
    const ok = await onCopyProfileLink(activeHandle);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePolishWithAi = async () => {
    if (!draftNote.trim()) {
      setNoteError('Dictate or type a quick note first before polishing.');
      return;
    }
    setNoteError(null);
    setPolishing(true);
    try {
      const polished = await polishVoiceReview({
        appId: selectedReviewAppId,
        rawTranscript: draftNote.trim(),
      });
      setDraftNote(polished);
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Unable to polish note.');
    } finally {
      setPolishing(false);
    }
  };

  const handleSaveReview = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draftNote.trim()) {
      setNoteError('Enter or dictate a note before saving.');
      return;
    }
    const app = allItems.find((item) => item.id === selectedReviewAppId);
    onAddReview({
      id: `note-${Date.now()}`,
      appId: selectedReviewAppId,
      appName: app ? app.name : 'RGT Store',
      text: draftNote.trim(),
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setDraftNote('');
    setNoteError(null);
  };

  return (
    <div className="space-y-8">
      {/* Account Card */}
      <section className="rounded-2xl bg-[#11182B] border border-slate-800/90 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#102C75] to-[#5B13A8] border border-cyan-400/30 flex items-center justify-center shrink-0">
              <User className="w-8 h-8 sm:w-9 sm:h-9 text-cyan-200" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-display text-2xl font-bold text-white">
                  {viewedUsername
                    ? `@${activeHandle}`
                    : signedIn
                      ? profileName
                      : 'My RGT Store Profile'}
                </h1>
                {!viewedUsername && (
                  <span className="font-mono text-xs text-cyan-300">
                    @{activeHandle}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-400">
                {viewedUsername
                  ? 'Shared RGT Store creator profile link'
                  : signedIn
                    ? `Signed in · ${installedItems.length} installed · ${savedReleases.length} release reminders`
                    : 'Sign in to manage your installed apps and release reminders'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {viewedUsername && (
              <button
                type="button"
                onClick={onClearViewedUsername}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-700 text-slate-200 hover:text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Back to My Profile</span>
              </button>
            )}

            {signedIn ? (
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-700 text-slate-200 hover:text-white text-sm font-medium inline-flex items-center gap-2 self-start md:self-center whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            ) : (
              <form onSubmit={handleSignInSubmit} className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <label htmlFor="profile-name-input" className="sr-only">
                  Display name
                </label>
                <input
                  id="profile-name-input"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter display name"
                  className="min-h-[44px] rounded-xl bg-[#151B31] border border-slate-700 px-3.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-sm hover:bg-cyan-300 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Sign In</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Shareable Profile Link Bar */}
        <div className="pt-5 border-t border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
            {!viewedUsername && (
              <div className="flex items-center gap-2 shrink-0">
                <label htmlFor="profile-username-input" className="text-xs font-medium text-slate-400 whitespace-nowrap">
                  Username
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 font-mono text-xs text-slate-400 select-none">@</span>
                  <input
                    id="profile-username-input"
                    type="text"
                    value={handleInput}
                    onChange={(e) => {
                      setHandleInput(e.target.value);
                      onUpdateUsername(e.target.value);
                    }}
                    onBlur={() => setHandleInput(resolveProfileUsername(handleInput, username))}
                    placeholder="tafrim"
                    className="w-40 min-h-[40px] rounded-xl bg-[#151B31] border border-slate-700/80 pl-7 pr-3 font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
            )}

            <p className="font-mono text-xs text-slate-400 truncate">
              {profileLink}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyLinkClick()}
            aria-label={`Copy profile link for ${activeHandle}`}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#151B31] border border-cyan-400/40 text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 text-xs font-semibold inline-flex items-center gap-2 self-start lg:self-center whitespace-nowrap transition-colors shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Copied Link</span>
              </>
            ) : (
              <>
                <Link2 className="w-4 h-4" aria-hidden="true" />
                <span>Copy Profile Link</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Creator Publishing Card (Add App) */}
      <section className="rounded-2xl bg-[#11182B] border border-slate-800/90 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#151B31] border border-cyan-400/30 flex items-center justify-center shrink-0">
            <PlusSquare className="w-6 h-6 text-cyan-300" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">Add App</h2>
            <p className="text-sm text-slate-400">
              Publish your web game or app with logo, screenshots, and an HTTPS play link.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenAddApp}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-sm hover:bg-cyan-300 transition-colors inline-flex items-center gap-2 self-start sm:self-center whitespace-nowrap shrink-0"
        >
          <PlusSquare className="w-4 h-4" aria-hidden="true" />
          <span>Publish Game</span>
        </button>
      </section>

      {/* Profile QR Code */}
      <ProfileQRCode userId={activeHandle} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Installed Apps Library */}
        <section className="rounded-2xl bg-[#11182B] border border-slate-800/90 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Installed Library</h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {installedItems.length} apps
            </span>
          </div>

          {installedItems.length === 0 ? (
            <p className="text-sm text-slate-400 py-6">
              No apps installed yet. Open any game or app card and select Install to add it here.
            </p>
          ) : (
            <div className="space-y-3">
              {installedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3 border-b border-slate-800/70 last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => onSelectApp(item)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1"
                  >
                    <AppArtwork item={item} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                      <p className="text-xs text-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Installed · v{item.version}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.url && (
                      <button
                        type="button"
                        onClick={() => onPlayApp(item)}
                        aria-label={`Play ${item.name}`}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-400 text-slate-950 hover:bg-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        <span>Play</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onUninstall(item)}
                      aria-label={`Uninstall ${item.name}`}
                      className="min-h-[40px] min-w-[40px] p-2 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-[#151B31] flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Voice Review / Note Dictation (gemini-3.5-transcribe + gemini-4-hydrogen) */}
        <section className="rounded-2xl bg-[#11182B] border border-slate-800/90 p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Voice Notes &amp; Reviews
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Dictate a quick review with your microphone or upload an audio clip.
            </p>
          </div>

          <form onSubmit={handleSaveReview} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
              <div className="flex items-center gap-2">
                <label htmlFor="review-app-select" className="text-xs text-slate-400">
                  App
                </label>
                <select
                  id="review-app-select"
                  value={selectedReviewAppId}
                  onChange={(e) => setSelectedReviewAppId(e.target.value)}
                  className="min-h-[38px] rounded-xl bg-[#151B31] border border-slate-700 px-3 text-xs font-medium text-white focus:outline-none focus:border-cyan-400"
                >
                  {allItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <VoiceInputButton
                label="Dictate Note"
                allowFileUpload
                onTranscript={(text) => {
                  setNoteError(null);
                  setDraftNote((prev) => (prev ? `${prev} ${text}` : text));
                }}
                onError={(msg) => setNoteError(msg)}
              />
            </div>

            <label htmlFor="voice-review-textarea" className="sr-only">
              App review or note
            </label>
            <textarea
              id="voice-review-textarea"
              rows={3}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="Speak or type your impressions..."
              className="w-full rounded-xl bg-[#151B31] border border-slate-700/80 p-3 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            />

            {noteError && (
              <p role="alert" className="text-xs text-rose-300">
                {noteError}
              </p>
            )}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={polishing}
                onClick={() => void handlePolishWithAi()}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-700 text-cyan-200 hover:border-cyan-400/50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{polishing ? 'Polishing...' : 'Polish Note'}</span>
              </button>

              <button
                type="submit"
                className="min-h-[40px] px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 transition-colors"
              >
                Save Note
              </button>
            </div>
          </form>

          {reviews.length > 0 && (
            <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
              {reviews.map((note) => (
                <div key={note.id} className="text-sm space-y-0.5">
                  <p className="text-xs text-cyan-300 font-medium">
                    {note.appName} · {note.createdAt}
                  </p>
                  <p className="text-slate-200 leading-relaxed">{note.text}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
