import Fuse from 'fuse.js';
import type { SearchResult, BookmarkNode, QuickAccessLink } from '@/types';

type SearchableItem = {
  id: string;
  title: string;
  url: string;
  type: 'bookmark' | 'quickAccess';
  favicon?: string;
};

/**
 * Search service with fuzzy matching
 */
class SearchService {
  private static fuse: Fuse<SearchableItem> | null = null;

  /**
   * Build search index from bookmarks and quick access links
   */
  static buildIndex(
    bookmarks: BookmarkNode[],
    quickAccessLinks: QuickAccessLink[]
  ): void {
    const items: SearchableItem[] = [
      ...bookmarks.map((b) => ({
        id: b.id,
        title: b.title,
        url: b.url || '',
        type: 'bookmark' as const,
        favicon: b.favicon,
      })),
      ...quickAccessLinks.map((link) => ({
        id: link.id,
        title: link.title,
        url: link.url,
        type: 'quickAccess' as const,
        favicon: link.icon,
      })),
    ];

    this.fuse = new Fuse(items, {
      keys: [
        { name: 'title', weight: 0.7 },
        { name: 'url', weight: 0.3 },
      ],
      threshold: 0.3,
      ignoreLocation: true,
      minMatchCharLength: 2,
    });
  }

  /**
   * Search for items
   */
  static search(query: string, limit: number = 10): SearchResult[] {
    if (!this.fuse || !query || query.length < 2) {
      return [];
    }

    const results = this.fuse.search(query, { limit });

    return results.map((r) => ({
      id: r.item.id,
      type: r.item.type,
      title: r.item.title,
      url: r.item.url,
      favicon: r.item.favicon,
      matchScore: r.score || 0,
    }));
  }

  /**
   * Clear the index
   */
  static clearIndex(): void {
    this.fuse = null;
  }
}

export default SearchService;
