import type { ReleaseEvent, StoreCategory, StoreItem, StoreNavTab } from '../data/storeCatalog';

export type SortOrder = 'featured' | 'rating' | 'name';

export function filterStoreItems(
  items: StoreItem[],
  selectedPage: StoreNavTab,
  searchText: string,
): StoreItem[] {
  const normalizedQuery = searchText.trim().toLowerCase();

  return items.filter((item) => {
    const matchesPage =
      selectedPage === 'Home' ||
      selectedPage === 'Profile' ||
      selectedPage === 'Calendar' ||
      (selectedPage === 'Games' && item.category === 'Games') ||
      (selectedPage === 'Apps' && item.category === 'Apps');

    if (!matchesPage) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.developer.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function sortStoreItems(items: StoreItem[], sortBy: SortOrder): StoreItem[] {
  const copy = [...items];
  if (sortBy === 'rating') {
    return copy.sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
  }
  if (sortBy === 'name') {
    return copy.sort((a, b) => a.name.localeCompare(b.name));
  }
  return copy;
}

export function filterReleaseEvents(
  events: ReleaseEvent[],
  category: 'All' | StoreCategory,
): ReleaseEvent[] {
  if (category === 'All') {
    return events;
  }
  return events.filter((event) => event.category === category);
}

export function toggleIdInList(list: string[], id: string): string[] {
  if (list.includes(id)) {
    return list.filter((entry) => entry !== id);
  }
  return [...list, id];
}

export function addIdToList(list: string[], id: string): string[] {
  if (list.includes(id)) {
    return list;
  }
  return [...list, id];
}

export function removeIdFromList(list: string[], id: string): string[] {
  return list.filter((entry) => entry !== id);
}

export function cleanVoiceTranscript(rawText: string): string {
  return rawText
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.?!]+$/, '');
}

export function formatDurationSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function isValidHttpsUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

export interface PublishAppInput {
  name: string;
  url: string;
  description: string;
  logoUrl: string;
  screenshots: string[];
}

export function validatePublishForm(input: PublishAppInput): string | null {
  if (
    !input.name.trim() ||
    !input.url.trim() ||
    !input.description.trim() ||
    !input.logoUrl.trim() ||
    input.screenshots.length === 0
  ) {
    return 'Please complete all fields, upload a logo, and add at least 1 screenshot.';
  }

  if (!isValidHttpsUrl(input.url)) {
    return 'Enter a valid HTTPS game URL (e.g. https://example.com/game).';
  }

  return null;
}

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function resolveProfileUsername(raw: string, fallback = 'tafrim'): string {
  return normalizeUsername(raw) || normalizeUsername(fallback) || 'tafrim';
}

export function buildProfileLink(origin: string, username: string): string {
  const cleanOrigin = origin.trim().replace(/\/+$/, '');
  const handle = resolveProfileUsername(username);
  return `${cleanOrigin}/profile/${encodeURIComponent(handle)}`;
}

export function parseProfileUsernameFromLocation(
  pathname: string,
  search: string,
): string | null {
  try {
    const params = new URLSearchParams(search);
    const queryHandle = params.get('profile');
    if (queryHandle) {
      const normalized = normalizeUsername(queryHandle);
      if (normalized) return normalized;
    }
  } catch {
    // Ignore malformed search query
  }

  const match = pathname.match(/^\/(?:u|profile)\/([^/?#]+)\/?$/i);
  if (match?.[1]) {
    const decoded = decodeURIComponent(match[1]);
    const normalized = normalizeUsername(decoded);
    if (normalized) return normalized;
  }

  return null;
}
