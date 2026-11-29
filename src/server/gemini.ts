import { GoogleGenAI, Type } from '@google/genai';
import { RELEASE_CALENDAR, STORE_ITEMS, type StoreItem } from '../data/storeCatalog';
import { loadPublishedApps } from './publishedApps';

function getCombinedCatalog(): StoreItem[] {
  return [...loadPublishedApps(), ...STORE_ITEMS];
}

let cachedClient: GoogleGenAI | null = null;
let cachedBetaClient: GoogleGenAI | null = null;

function getApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiConfigError(
      'GEMINI_API_KEY is not configured. Set it in Settings > Secrets to enable AI and voice transcription.',
    );
  }
  return apiKey;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = getApiKey();
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

function getGeminiBetaClient(): GoogleGenAI {
  const apiKey = getApiKey();
  if (!cachedBetaClient) {
    cachedBetaClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedBetaClient;
}

export class GeminiConfigError extends Error {
  statusCode = 503;
}

export interface StoreRecommendationResult {
  reply: string;
  recommendedIds: string[];
  suggestedSearchQuery: string;
}

export function extractGeminiErrorMessage(err: unknown): {
  status: number;
  message: string;
} {
  if (err instanceof GeminiConfigError) {
    return { status: err.statusCode, message: err.message };
  }

  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'The configured Gemini API key was rejected. Check your key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini quota limit reached right now. Please retry shortly or check Settings > Secrets.',
    };
  }
  return {
    status: 502,
    message: raw || 'Upstream Gemini request failed.',
  };
}

export async function transcribeAudioBuffer(params: {
  audioBase64: string;
  mimeType: string;
}): Promise<string> {
  const ai = getGeminiBetaClient();
  const cleanMime = params.mimeType.split(';')[0]?.trim() || 'audio/webm';

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-transcribe',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: cleanMime,
            data: params.audioBase64,
          },
        },
        {
          text: 'Transcribe the spoken audio accurately into plain text. Return only the transcribed words with no commentary.',
        },
      ],
    },
  });

  return (response.text ?? '').trim();
}

export async function recommendStoreItems(params: {
  query: string;
  installedIds?: string[];
  activeTab?: string;
}): Promise<StoreRecommendationResult> {
  const ai = getGeminiClient();
  const catalog = getCombinedCatalog();

  const catalogContext = catalog
    .map(
      (item) =>
        `- id: "${item.id}", name: "${item.name}", category: "${item.category}", price: "${item.priceLabel}", size: "${item.size}", rating: ${item.rating}, summary: "${item.description}", details: "${item.longDescription}"`,
    )
    .join('\n');

  const releaseContext = RELEASE_CALENDAR.map(
    (ev) => `- ${ev.monthLabel}: "${ev.title}" (${ev.appId}) — ${ev.summary}`,
  ).join('\n');

  const installedNote =
    params.installedIds && params.installedIds.length > 0
      ? `Already installed by user: ${params.installedIds.join(', ')}.`
      : 'User has no apps installed yet.';

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `User request: "${params.query}"\nCurrent tab: ${params.activeTab || 'Home'}\n${installedNote}`,
    config: {
      systemInstruction: `You are the RGT Store Concierge. Help users discover games, creator apps, and upcoming releases strictly from the RGT Store catalog below. Keep replies concise (2-4 crisp sentences), practical, and grounded only in these items. Only return item ids that exist in the catalog.\n\nCatalog:\n${catalogContext}\n\nUpcoming Releases:\n${releaseContext}`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description: 'Helpful concise answer grounded in the RGT Store catalog.',
          },
          recommendedIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Matching catalog item ids (e.g. "rgt", "asphalt-8", "minecraft", "tafrim-gaming", "photoshop").',
          },
          suggestedSearchQuery: {
            type: Type.STRING,
            description: 'Optional short 1-2 word search filter query, or empty string if not needed.',
          },
        },
        required: ['reply', 'recommendedIds', 'suggestedSearchQuery'],
      },
    },
  });

  const rawJson = (response.text ?? '{}').trim();
  const parsed = JSON.parse(rawJson) as Partial<StoreRecommendationResult>;
  const validIds = new Set(catalog.map((item) => item.id));

  return {
    reply: parsed.reply?.trim() || 'Here are the closest matches from the RGT Store catalog.',
    recommendedIds: Array.isArray(parsed.recommendedIds)
      ? parsed.recommendedIds.filter((id) => typeof id === 'string' && validIds.has(id))
      : [],
    suggestedSearchQuery:
      typeof parsed.suggestedSearchQuery === 'string' ? parsed.suggestedSearchQuery.trim() : '',
  };
}

export async function generateAppBrief(params: {
  appId: string;
  question?: string;
}): Promise<string> {
  const catalog = getCombinedCatalog();
  const item = catalog.find((entry) => entry.id === params.appId);
  if (!item) {
    throw new Error(`Unknown app id: ${params.appId}`);
  }

  const ai = getGeminiClient();
  const prompt = params.question?.trim()
    ? `Answer this user question about ${item.name}: "${params.question.trim()}"`
    : `Give a crisp 3-bullet quick brief for ${item.name}: who it fits best, standout gameplay or workflow strength, and storage/setup tip.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `${prompt}\n\nApp Data:\nName: ${item.name}\nCategory: ${item.category}\nDeveloper: ${item.developer}\nVersion: ${item.version}\nSize: ${item.size}\nRating: ${item.rating}/5\nDescription: ${item.longDescription}\nHighlights: ${item.highlights.join('; ')}\nWhat's New: ${item.whatsNew}`,
    config: {
      systemInstruction:
        'You are the RGT Store App Advisor. Keep answers concise, accurate to the app data provided, and formatted as plain readable text without markdown heading clutter.',
    },
  });

  return (response.text ?? '').trim();
}

export async function polishReviewNote(params: {
  appId: string;
  rawTranscript: string;
}): Promise<string> {
  const catalog = getCombinedCatalog();
  const item = catalog.find((entry) => entry.id === params.appId);
  const appName = item ? item.name : 'this app';
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Clean up this spoken user note about ${appName} into a crisp, natural 1-2 sentence store review without inventing facts:\n\n"${params.rawTranscript}"`,
  });

  return (response.text ?? params.rawTranscript).trim();
}
