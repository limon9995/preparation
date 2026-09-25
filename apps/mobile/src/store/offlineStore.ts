// Local cache for "download for offline" content (chorcha-style offline paper download),
// backed by AsyncStorage — plain JSON text (question banks, written papers), not binary
// files, so AsyncStorage is sufficient and avoids adding expo-file-system as a new native
// dependency. Scoped deliberately to *self-check* content (MCQ Question Bank chapters and
// admission Written papers, both of which already show correct answers/model answers
// on-screen during normal untimed browsing) — NOT scored/timed exam attempts, since those
// need a live server round-trip for integrity and scoring regardless of connectivity.
import AsyncStorage from '@react-native-async-storage/async-storage';

export type OfflineContentType = 'mcq' | 'written';

export interface OfflineManifestEntry {
  id: string; // chapterId (mcq) or examId (written)
  type: OfflineContentType;
  title: string;
  subtitle: string;
  downloadedAt: string;
}

const MANIFEST_KEY = 'offline_manifest_v1';
const contentKey = (type: OfflineContentType, id: string) => `offline_content_v1_${type}_${id}`;

async function getManifest(): Promise<OfflineManifestEntry[]> {
  const raw = await AsyncStorage.getItem(MANIFEST_KEY);
  return raw ? (JSON.parse(raw) as OfflineManifestEntry[]) : [];
}

async function saveManifest(manifest: OfflineManifestEntry[]) {
  await AsyncStorage.setItem(MANIFEST_KEY, JSON.stringify(manifest));
}

export const offlineStore = {
  async download<T>(entry: Omit<OfflineManifestEntry, 'downloadedAt'>, content: T) {
    await AsyncStorage.setItem(contentKey(entry.type, entry.id), JSON.stringify(content));
    const manifest = await getManifest();
    const withoutThis = manifest.filter((m) => !(m.type === entry.type && m.id === entry.id));
    withoutThis.unshift({ ...entry, downloadedAt: new Date().toISOString() });
    await saveManifest(withoutThis);
  },

  async getContent<T>(type: OfflineContentType, id: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(contentKey(type, id));
    return raw ? (JSON.parse(raw) as T) : null;
  },

  async isDownloaded(type: OfflineContentType, id: string): Promise<boolean> {
    const manifest = await getManifest();
    return manifest.some((m) => m.type === type && m.id === id);
  },

  async remove(type: OfflineContentType, id: string) {
    await AsyncStorage.removeItem(contentKey(type, id));
    const manifest = await getManifest();
    await saveManifest(manifest.filter((m) => !(m.type === type && m.id === id)));
  },

  async list(): Promise<OfflineManifestEntry[]> {
    return getManifest();
  },
};
