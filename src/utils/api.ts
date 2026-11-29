import type { StoreCategory, StoreItem } from '../data/storeCatalog';

export interface AiRecommendationResponse {
  reply: string;
  recommendedIds: string[];
  suggestedSearchQuery: string;
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      if (commaIndex === -1) {
        reject(new Error('Could not encode audio data.'));
        return;
      }
      resolve(result.slice(commaIndex + 1));
    };
    reader.onerror = () => reject(new Error('Failed to read audio buffer.'));
    reader.readAsDataURL(blob);
  });
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      typeof data?.error === 'string' && data.error.trim().length > 0
        ? data.error
        : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export async function fetchPublishedApps(): Promise<StoreItem[]> {
  const res = await fetch('/api/apps');
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'Failed to load published apps.');
  }
  return Array.isArray(data.items) ? (data.items as StoreItem[]) : [];
}

export async function publishApp(payload: {
  name: string;
  url: string;
  description: string;
  category: StoreCategory;
  developer?: string;
  logoUrl: string;
  screenshots: string[];
}): Promise<StoreItem> {
  const data = await postJson<{ item: StoreItem }>('/api/apps', payload);
  return data.item;
}

export async function recordAppInstall(appId: string): Promise<StoreItem | null> {
  const data = await postJson<{ item: StoreItem | null }>(
    `/api/apps/${encodeURIComponent(appId)}/install`,
    {},
  );
  return data.item;
}

export async function transcribeAudio(blob: Blob): Promise<string> {
  const audioBase64 = await blobToBase64(blob);
  const mimeType = blob.type || 'audio/webm';
  const data = await postJson<{ text: string }>('/api/transcribe', {
    audioBase64,
    mimeType,
  });
  return data.text;
}

export async function fetchStoreRecommendations(params: {
  query: string;
  installedIds: string[];
  activeTab: string;
}): Promise<AiRecommendationResponse> {
  return postJson<AiRecommendationResponse>('/api/ai/recommend', params);
}

export async function fetchAppBrief(params: {
  appId: string;
  question?: string;
}): Promise<string> {
  const data = await postJson<{ summary: string }>('/api/ai/app-brief', params);
  return data.summary;
}

export async function polishVoiceReview(params: {
  appId: string;
  rawTranscript: string;
}): Promise<string> {
  const data = await postJson<{ polished: string }>('/api/ai/polish-review', params);
  return data.polished;
}
