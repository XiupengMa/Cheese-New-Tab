import type { FaviconCache } from '@/types';
import StorageService from './storageService';
import { STORAGE_KEYS, CACHE_DURATION_MS } from '@/utils/defaults';

/**
 * Favicon service with local caching
 */
class FaviconService {
  private static cache: FaviconCache = {};

  /**
   * Initialize cache from storage
   */
  static async init(): Promise<void> {
    const stored = await StorageService.get<FaviconCache>(
      STORAGE_KEYS.FAVICON_CACHE
    );
    if (stored) {
      this.cache = stored;
      await this.cleanExpired();
    }
  }

  /**
   * Get favicon for URL
   */
  static async getFavicon(url: string): Promise<string | null> {
    try {
      const domain = new URL(url).origin;

      // Check cache
      const cached = this.cache[domain];
      if (cached && new Date(cached.expiresAt) > new Date()) {
        return cached.dataUri;
      }

      // Fetch favicon
      const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
      const response = await fetch(faviconUrl);
      const blob = await response.blob();

      // Convert to data URI
      const dataUri = await this.blobToDataUri(blob);

      // Cache it
      this.cache[domain] = {
        dataUri,
        fetchedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + CACHE_DURATION_MS).toISOString(),
      };

      await this.saveCache();

      return dataUri;
    } catch (error) {
      console.error('Failed to fetch favicon:', error);
      return null;
    }
  }

  /**
   * Convert blob to data URI
   */
  private static blobToDataUri(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /**
   * Save cache to storage
   */
  private static async saveCache(): Promise<void> {
    await StorageService.set(STORAGE_KEYS.FAVICON_CACHE, this.cache);
  }

  /**
   * Clean expired entries
   */
  private static async cleanExpired(): Promise<void> {
    const now = new Date();
    let hasExpired = false;

    for (const [domain, entry] of Object.entries(this.cache)) {
      if (new Date(entry.expiresAt) < now) {
        delete this.cache[domain];
        hasExpired = true;
      }
    }

    if (hasExpired) {
      await this.saveCache();
    }
  }

  /**
   * Clear entire cache
   */
  static async clearCache(): Promise<void> {
    this.cache = {};
    await StorageService.remove(STORAGE_KEYS.FAVICON_CACHE);
  }
}

export default FaviconService;
