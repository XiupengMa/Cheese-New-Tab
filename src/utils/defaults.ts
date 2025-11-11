import type { Config } from '@/types';

export const DEFAULT_CONFIG: Config = {
  version: '1.0.0',
  lastModified: new Date().toISOString(),
  user: {
    theme: 'light',
    gridColumns: 12,
    rowHeight: 100,
    gap: 16,
  },
  layout: {
    breakpoints: {
      lg: 1200,
      md: 768,
      sm: 480,
    },
    cols: {
      lg: 12,
      md: 8,
      sm: 4,
    },
  },
  widgets: [
    {
      id: 'search_default',
      type: 'search',
      name: 'Search',
      emoji: '🔍',
      position: { x: 0, y: 0 },
      size: { w: 24, h: 1 },
      config: {
        placeholder: 'Search bookmarks and quick access...',
        maxResults: 10,
        searchBookmarks: true,
        searchQuickAccess: true,
        debounceMs: 300,
      },
      visible: true,
    },
    {
      id: 'bookmarks_default',
      type: 'bookmarks',
      name: 'Bookmarks',
      emoji: '📚',
      position: { x: 0, y: 1 },
      size: { w: 12, h: 4 },
      config: {
        syncEnabled: true,
        foldersToShow: [],
        displayStyle: 'list',
        showFolderStructure: true,
        expandedFolders: [],
        currentFolderId: null,
        breadcrumbs: [],
      },
      visible: true,
    },
    {
      id: 'quickaccess_default',
      type: 'quickAccess',
      name: 'Quick Access',
      emoji: '⭐',
      position: { x: 12, y: 1 },
      size: { w: 12, h: 4 },
      config: {
        links: [],
        displayStyle: 'list',
        iconsEnabled: true,
        showUrls: true,
      },
      visible: true,
    },
  ],
};

export const STORAGE_KEYS = {
  CONFIG: 'chrome-landing-config',
  BOOKMARKS: 'chrome-landing-bookmarks',
  FAVICON_CACHE: 'favicon-cache',
} as const;

export const CACHE_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
