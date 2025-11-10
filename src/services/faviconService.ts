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

      // 1. Try common favicon paths (fast, works for most sites)
      dataUri = await this.tryCommonFaviconPaths(domain);

      // 2. Try parsing HTML to find actual favicon URL (for sites with non-standard paths)
      if (!dataUri) {
        dataUri = await this.tryParseFaviconFromHtml(url);
      }

      // 3. Fall back to Google's favicon service
      if (!dataUri) {
        dataUri = await this.tryGoogleFavicon(domain);
      }

      // 4. Try DuckDuckGo's favicon service as final fallback
      if (!dataUri) {
        dataUri = await this.tryDuckDuckGoFavicon(domain);
      }

      // Cache the favicon if we got one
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
   * Try to parse HTML and find the actual favicon URL
   */
  private static async tryParseFaviconFromHtml(url: string): Promise<string | null> {
    try {
      const parsedUrl = new URL(url);
      const domain = parsedUrl.origin;

      // Fetch the HTML page
      const response = await fetch(url, {
        credentials: 'include',
        headers: {
          'Accept': 'text/html',
        },
        cache: 'no-cache',
      });

      if (!response.ok) {
        return null;
      }

      const html = await response.text();

      // Use regex to extract link tags without parsing/executing HTML
      // This avoids CSP violations and script execution
      const linkRegex = /<link[^>]*(?:rel=["'](?:shortcut )?icon["']|rel=["']apple-touch-icon(?:-precomposed)?["'])[^>]*>/gi;
      const hrefRegex = /href=["']([^"']+)["']/i;

      // Also check for reverse order (href before rel)
      const linkRegex2 = /<link[^>]*href=["']([^"']+)["'][^>]*rel=["'](?:shortcut )?icon["'][^>]*>/gi;

      const matches1 = html.match(linkRegex) || [];
      const matches2 = html.match(linkRegex2) || [];
      const allMatches = [...matches1, ...matches2];

      if (allMatches.length === 0) {
        return null;
      }

      for (const linkTag of allMatches) {
        const hrefMatch = linkTag.match(hrefRegex);
        if (hrefMatch && hrefMatch[1]) {
          let faviconPath = hrefMatch[1];

          // Skip data URIs and invalid URLs
          if (faviconPath.startsWith('data:') || faviconPath.startsWith('javascript:')) {
            continue;
          }

          // Convert relative URLs to absolute
          let faviconUrl: string;
          try {
            if (faviconPath.startsWith('//')) {
              // Protocol-relative URL
              faviconUrl = parsedUrl.protocol + faviconPath;
            } else if (faviconPath.startsWith('/')) {
              // Root-relative URL
              faviconUrl = domain + faviconPath;
            } else if (faviconPath.startsWith('http://') || faviconPath.startsWith('https://')) {
              // Absolute URL
              faviconUrl = faviconPath;
            } else {
              // Relative URL
              const basePath = url.substring(0, url.lastIndexOf('/') + 1);
              faviconUrl = basePath + faviconPath;
            }
          } catch {
            continue;
          }

          // Fetch the favicon
          try {
            const faviconResponse = await fetch(faviconUrl, {
              credentials: 'include',
            });

            if (faviconResponse.ok) {
              const blob = await faviconResponse.blob();
              if (blob.type.startsWith('image/')) {
                return await this.blobToDataUri(blob);
              }
            }
          } catch {
            // Try next favicon
            continue;
          }
        }
      }
    } catch (error) {
      // HTML parsing failed
    }
    return null;
  }

  /**
   * Try common favicon paths
   */
  private static async tryCommonFaviconPaths(domain: string): Promise<string | null> {
    // Common favicon locations in order of likelihood
    const commonPaths = [
      '/favicon.ico',
      '/favicon.png',
      '/public/img/favicon.ico',
      '/public/img/favicon.png',
      '/public/img/fav32.png',
      '/static/favicon.ico',
      '/static/img/favicon.ico',
      '/assets/favicon.ico',
      '/images/favicon.ico',
      '/img/favicon.ico',
      '/apple-touch-icon.png',
      '/apple-touch-icon-precomposed.png',
    ];

    for (const path of commonPaths) {
      try {
        const faviconUrl = `${domain}${path}`;
        const response = await fetch(faviconUrl, {
          credentials: 'include',
          mode: 'cors',
        });

        if (response.ok) {
          const blob = await response.blob();
          if (blob.type.startsWith('image/') && blob.size > 0) {
            return await this.blobToDataUri(blob);
          }
        }
      } catch {
        // Try next path
        continue;
      }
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
