/**
 * Unified storage service that abstracts storage backend
 * Uses chrome.storage.local in extension context, localStorage as fallback
 */
class StorageService {
  private static isExtension =
    typeof chrome !== 'undefined' && chrome?.storage?.local;

  /**
   * Save data to storage
   */
  static async set<T>(key: string, value: T): Promise<void> {
    if (this.isExtension) {
      await chrome.storage.local.set({ [key]: value });
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }

  /**
   * Get data from storage
   */
  static async get<T>(key: string): Promise<T | null> {
    if (this.isExtension) {
      const result = await chrome.storage.local.get(key);
      return result[key] ?? null;
    } else {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    }
  }

  /**
   * Remove data from storage
   */
  static async remove(key: string): Promise<void> {
    if (this.isExtension) {
      await chrome.storage.local.remove(key);
    } else {
      localStorage.removeItem(key);
    }
  }

  /**
   * Clear all storage
   */
  static async clear(): Promise<void> {
    if (this.isExtension) {
      await chrome.storage.local.clear();
    } else {
      localStorage.clear();
    }
  }

  /**
   * Get storage size info
   */
  static async getSize(): Promise<{ bytes: number; maxBytes: number }> {
    if (this.isExtension) {
      const bytes = await chrome.storage.local.getBytesInUse();
      return {
        bytes,
        maxBytes: chrome.storage.local.QUOTA_BYTES,
      };
    }
    // Rough estimate for localStorage
    const total = Object.keys(localStorage).reduce(
      (acc, key) => acc + (localStorage.getItem(key)?.length || 0),
      0
    );
    return {
      bytes: total,
      maxBytes: 5 * 1024 * 1024, // 5MB typical limit
    };
  }
}

export default StorageService;
