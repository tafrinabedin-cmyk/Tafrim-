export type StoreCategory = 'Games' | 'Apps';

export type StoreNavTab = 'Home' | 'Games' | 'Apps' | 'Calendar' | 'Profile';

export interface StoreItem {
  id: string;
  name: string;
  category: StoreCategory;
  description: string;
  longDescription: string;
  developer: string;
  version: string;
  size: string;
  rating: number;
  downloads: string;
  free: boolean;
  priceLabel: string;
  iconKey: 'rgt' | 'tafrim' | 'photoshop' | 'asphalt8' | 'minecraft' | 'custom';
  accentFrom: string;
  accentTo: string;
  highlights: string[];
  whatsNew: string;
  ageRating: string;
  logoUrl?: string;
  url?: string;
  screenshots?: string[];
  installCount?: number;
  isPublished?: boolean;
}

export interface ReleaseEvent {
  id: string;
  title: string;
  appId: string;
  category: StoreCategory;
  releaseDate: string;
  monthLabel: string;
  summary: string;
  versionTag: string;
  type: 'New Release' | 'Major Update' | 'Live Event';
}

export interface StoreNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  appId?: string;
  read: boolean;
}

export const RGT_LOGO_PATH =
  '/assets/aistudio/file_0000000058f482118a03aaef8536c32d_f1226de2.png';

export const STORE_ITEMS: StoreItem[] = [
  {
    id: 'rgt',
    name: 'RGT',
    category: 'Games',
    description: 'Reckless Grid Territory - Open World Game',
    longDescription:
      'Explore an expansive neon-lit urban archipelago in Reckless Grid Territory. Switch seamlessly between high-torque street racers, rooftop traversal, and dynamic territory missions with full controller support.',
    developer: 'RGT Interactive',
    version: '2.4.0',
    size: '2.4 GB',
    rating: 4.9,
    downloads: '1.2M+',
    free: true,
    priceLabel: 'Free',
    iconKey: 'rgt',
    accentFrom: '#102C75',
    accentTo: '#5B13A8',
    highlights: [
      '42 km² seamless open-world district grid',
      'Custom vehicle tuning & street physics engine',
      'Co-op convoy contracts and seasonal leaderboards',
    ],
    whatsNew:
      'Added Sector Zero coastal highway, weather reflections, and 60 FPS performance tuning.',
    ageRating: '12+',
  },
  {
    id: 'tafrim-gaming',
    name: 'TAFRIM GAMING',
    category: 'Apps',
    description: 'Gaming videos and creator content',
    longDescription:
      'Stream creator walkthroughs, tournament highlights, frame-by-frame breakdowns, and live developer diaries curated for mobile and desktop gamers.',
    developer: 'Tafrim Media Lab',
    version: '4.1.2',
    size: '68 MB',
    rating: 4.7,
    downloads: '480K+',
    free: true,
    priceLabel: 'Free',
    iconKey: 'tafrim',
    accentFrom: '#0E7490',
    accentTo: '#4338CA',
    highlights: [
      'Low-latency creator livestreams and VOD chapters',
      'Offline clip queue for commutes',
      'Integrated tournament schedule alerts',
    ],
    whatsNew:
      'Redesigned creator channel shelves and added 1080p60 background audio playback.',
    ageRating: '12+',
  },
  {
    id: 'photoshop',
    name: 'Photoshop',
    category: 'Apps',
    description: 'Photo and graphic editing application',
    longDescription:
      'Precision layer compositing, RAW color grading, masking, and typography tools built for thumbnails, game cover art, and studio photography workflows.',
    developer: 'Adobe Creative Suite',
    version: '26.2',
    size: '410 MB',
    rating: 4.8,
    downloads: '10M+',
    free: true,
    priceLabel: 'Free',
    iconKey: 'photoshop',
    accentFrom: '#0369A1',
    accentTo: '#1E3A8A',
    highlights: [
      'Non-destructive adjustment layers and smart masks',
      'Hardware-accelerated brush and canvas engine',
      'Direct PSD cloud sync across devices',
    ],
    whatsNew:
      'Faster selection refinement and crisp 16-bit LUT presets for dark studio scenes.',
    ageRating: '4+',
  },
  {
    id: 'asphalt-8',
    name: 'Asphalt 8',
    category: 'Games',
    description: 'High-speed racing game',
    longDescription:
      'Launch off airborne ramps across Tokyo, Nevada, and Iceland in 300+ licensed hypercars and superbikes with barrel rolls, nitro shockwaves, and multiplayer leagues.',
    developer: 'Gameloft SE',
    version: '7.9.0',
    size: '3.1 GB',
    rating: 4.6,
    downloads: '50M+',
    free: true,
    priceLabel: 'Free',
    iconKey: 'asphalt8',
    accentFrom: '#DC2626',
    accentTo: '#7C2D12',
    highlights: [
      '300+ official hypercars and championship tracks',
      '8-player real-time multiplayer seasons',
      'Dynamic stunt physics and nitro boost chains',
    ],
    whatsNew:
      'Winter Apex Championship adds 4 electric track prototypes and updated drift handling.',
    ageRating: '7+',
  },
  {
    id: 'minecraft',
    name: 'Minecraft',
    category: 'Games',
    description: 'Explore and build your world',
    longDescription:
      'Mine resources, engineer redstone contraptions, survive nocturnal mobs, or build architectural wonders in infinite procedurally generated worlds with cross-platform realms.',
    developer: 'Mojang Studios',
    version: '1.21.4',
    size: '890 MB',
    rating: 4.9,
    downloads: '100M+',
    free: true,
    priceLabel: 'Free',
    iconKey: 'minecraft',
    accentFrom: '#15803D',
    accentTo: '#065F46',
    highlights: [
      'Creative, Survival, and Hardcore sandbox modes',
      'Cross-play Realms and community texture packs',
      'Deep redstone automation and biome exploration',
    ],
    whatsNew:
      'Pale Garden biome update introduces new timber blocks, creaking mobs, and lighting tweaks.',
    ageRating: '7+',
  },
];

export const RELEASE_CALENDAR: ReleaseEvent[] = [
  {
    id: 'rel-rgt-sector-zero',
    title: 'RGT: Sector Zero Coastal Expansion',
    appId: 'rgt',
    category: 'Games',
    releaseDate: '2026-12-04',
    monthLabel: 'Dec 4, 2026',
    summary:
      'Free open-world map expansion adding the Harbor Bridge circuit, night street meets, and 6 new tuner chassis.',
    versionTag: 'v2.5',
    type: 'Major Update',
  },
  {
    id: 'rel-tafrim-live',
    title: 'TAFRIM GAMING Creator Clips 2.0',
    appId: 'tafrim-gaming',
    category: 'Apps',
    releaseDate: '2026-12-11',
    monthLabel: 'Dec 11, 2026',
    summary:
      'Synchronized co-watch rooms, creator chapter markers, and multi-angle tournament replays.',
    versionTag: 'v4.2',
    type: 'Major Update',
  },
  {
    id: 'rel-asphalt-winter',
    title: 'Asphalt 8: Midnight Skyline Cup',
    appId: 'asphalt-8',
    category: 'Games',
    releaseDate: '2026-12-18',
    monthLabel: 'Dec 18, 2026',
    summary:
      'Limited-time ranked endurance tournament with exclusive neon livery unlocks and double nitro tokens.',
    versionTag: 'Season 19',
    type: 'Live Event',
  },
  {
    id: 'rel-photoshop-layers',
    title: 'Photoshop Mobile Layer Studio',
    appId: 'photoshop',
    category: 'Apps',
    releaseDate: '2027-01-08',
    monthLabel: 'Jan 8, 2027',
    summary:
      'Unified vector shape pen, fast perspective warp, and instant PNG sprite-sheet export for game creators.',
    versionTag: 'v26.5',
    type: 'Major Update',
  },
  {
    id: 'rel-minecraft-clockwork',
    title: 'Minecraft: Clockwork Caverns Preview',
    appId: 'minecraft',
    category: 'Games',
    releaseDate: '2027-01-22',
    monthLabel: 'Jan 22, 2027',
    summary:
      'Copper gear mechanisms, underground rail junctions, and deep-slate foundry chambers.',
    versionTag: 'v1.22',
    type: 'New Release',
  },
];

export const INITIAL_NOTIFICATIONS: StoreNotification[] = [
  {
    id: 'notif-1',
    title: 'RGT v2.4.0 is ready to install',
    body: 'Reckless Grid Territory added Sector Zero performance tuning and new street contracts.',
    timestamp: '2h ago',
    appId: 'rgt',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Upcoming Drop: Sector Zero Expansion',
    body: 'Scheduled for Dec 4, 2026. Set a release reminder in the Calendar tab.',
    timestamp: '1d ago',
    appId: 'rgt',
    read: false,
  },
];
