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

      // Try multiple sources in order of preference
      let dataUri: string | null = null;

      // 1. Try Chrome's favicon API if available (Chrome Extension context)
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        dataUri = await this.tryChromeFavicon(url);
      }

      // 2. Try direct favicon.ico from the domain
      if (!dataUri) {
        dataUri = await this.tryDirectFavicon(domain);
      }

      // 3. Fall back to Google's favicon service
      if (!dataUri) {
        dataUri = await this.tryGoogleFavicon(domain);
      }

      // 4. Try DuckDuckGo's favicon service as final fallback
      if (!dataUri) {
        dataUri = await this.tryDuckDuckGoFavicon(domain);
      }

      // If we got a favicon, cache it
      if (dataUri) {
        this.cache[domain] = {
          dataUri,
          fetchedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + CACHE_DURATION_MS).toISOString(),
        };
        await this.saveCache();
      }

      return dataUri;
    } catch (error) {
      console.error('Failed to fetch favicon:', error);
      return null;
    }
  }

  /**
   * Try Chrome's built-in favicon
   */
  private static async tryChromeFavicon(url: string): Promise<string | null> {
    try {
      const faviconUrl = `chrome://favicon/size/32@1x/${url}`;
      const response = await fetch(faviconUrl);
      if (response.ok) {
        const blob = await response.blob();
        return await this.blobToDataUri(blob);
      }
    } catch (error) {
      // Chrome favicon not available
    }
    return null;
  }

  /**
   * Try direct favicon.ico from domain root
   */
  private static async tryDirectFavicon(domain: string): Promise<string | null> {
    try {
      const faviconUrl = `${domain}/favicon.ico`;
      const response = await fetch(faviconUrl, { mode: 'cors' });
      if (response.ok) {
        const blob = await response.blob();
        // Check if it's actually an image
        if (blob.type.startsWith('image/')) {
          return await this.blobToDataUri(blob);
        }
      }
    } catch (error) {
      // Direct fetch failed (likely CORS or 404)
    }
    return null;
  }

  /**
   * Try Google's favicon service
   */
  private static async tryGoogleFavicon(domain: string): Promise<string | null> {
    try {
      const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
      const response = await fetch(faviconUrl);
      if (response.ok) {
        const blob = await response.blob();
        return await this.blobToDataUri(blob);
      }
    } catch (error) {
      // Google service failed
    }
    return null;
  }

  /**
   * Try DuckDuckGo's favicon service
   */
  private static async tryDuckDuckGoFavicon(domain: string): Promise<string | null> {
    try {
      const hostname = new URL(domain).hostname;
      const faviconUrl = `https://icons.duckduckgo.com/ip3/${hostname}.ico`;
      const response = await fetch(faviconUrl);
      if (response.ok) {
        const blob = await response.blob();
        return await this.blobToDataUri(blob);
      }
    } catch (error) {
      // DuckDuckGo service failed
    }
    return null;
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

  /**
   * Clear cache for a specific domain
   */
  static async clearDomainCache(url: string): Promise<void> {
    try {
      const domain = new URL(url).origin;
      delete this.cache[domain];
      await this.saveCache();
    } catch (error) {
      console.error('Failed to clear domain cache:', error);
    }
  }

  /**
   * Force refresh favicon for a URL (bypass cache)
   */
  static async refreshFavicon(url: string): Promise<string | null> {
    await this.clearDomainCache(url);
    return await this.getFavicon(url);
  }
}

export default FaviconService;
