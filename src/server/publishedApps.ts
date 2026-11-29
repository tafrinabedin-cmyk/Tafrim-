import fs from 'fs';
import path from 'path';
import type { StoreCategory, StoreItem } from '../data/storeCatalog';
import { validatePublishForm } from '../utils/storeLogic';

const DATA_DIR = path.resolve(process.cwd(), '.rgt-data');
const DATA_FILE = path.join(DATA_DIR, 'published-apps.json');

function ensureStorage(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf8');
  }
}

export function loadPublishedApps(): StoreItem[] {
  try {
    ensureStorage();
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoreItem[]) : [];
  } catch {
    return [];
  }
}

function savePublishedApps(items: StoreItem[]): void {
  ensureStorage();
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
}

export function createPublishedApp(payload: {
  name: string;
  url: string;
  description: string;
  category?: StoreCategory;
  developer?: string;
  logoUrl: string;
  screenshots: string[];
}): { error?: string; item?: StoreItem } {
  const cleanScreenshots = Array.isArray(payload.screenshots)
    ? payload.screenshots.filter((s) => typeof s === 'string' && s.trim().length > 0).slice(0, 8)
    : [];

  const validationError = validatePublishForm({
    name: typeof payload.name === 'string' ? payload.name : '',
    url: typeof payload.url === 'string' ? payload.url : '',
    description: typeof payload.description === 'string' ? payload.description : '',
    logoUrl: typeof payload.logoUrl === 'string' ? payload.logoUrl : '',
    screenshots: cleanScreenshots,
  });

  if (validationError) {
    return { error: validationError };
  }

  const slug = payload.name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);

  const item: StoreItem = {
    id: `${slug || 'app'}-${Date.now()}`,
    name: payload.name.trim(),
    category: payload.category === 'Apps' ? 'Apps' : 'Games',
    description: payload.description.trim().slice(0, 140),
    longDescription: payload.description.trim(),
    developer: payload.developer?.trim() || 'Community Creator',
    version: '1.0.0',
    size: 'Web App',
    rating: 5.0,
    downloads: '0 installs',
    free: true,
    priceLabel: 'Free',
    iconKey: 'custom',
    accentFrom: '#102C75',
    accentTo: '#5B13A8',
    highlights: [
      'Instant browser play via HTTPS',
      `${cleanScreenshots.length} creator screenshot${cleanScreenshots.length === 1 ? '' : 's'}`,
      'Community published title',
    ],
    whatsNew: 'Initial release published to RGT Store.',
    ageRating: '7+',
    logoUrl: payload.logoUrl.trim(),
    url: payload.url.trim(),
    screenshots: cleanScreenshots,
    installCount: 0,
    isPublished: true,
  };

  const existing = loadPublishedApps();
  savePublishedApps([item, ...existing]);
  return { item };
}

export function incrementPublishedInstallCount(appId: string): StoreItem | null {
  const existing = loadPublishedApps();
  const idx = existing.findIndex((entry) => entry.id === appId);
  if (idx === -1) return null;

  const target = existing[idx]!;
  const nextCount = (target.installCount ?? 0) + 1;
  const updated: StoreItem = {
    ...target,
    installCount: nextCount,
    downloads: `${nextCount} install${nextCount === 1 ? '' : 's'}`,
  };
  existing[idx] = updated;
  savePublishedApps(existing);
  return updated;
}
