# Chrome Landing Page - Technical Design Document

## Executive Summary

Technical specification for a Chrome extension that replaces the new tab page with a customizable, widget-based landing page. Built with React, TypeScript, and modern web technologies, with local-first storage and cloud sync capability.

---

## Table of Contents

1. [Technical Architecture](#1-technical-architecture)
2. [Technology Stack](#2-technology-stack)
3. [Data Models & Schemas](#3-data-models--schemas)
4. [Component Architecture](#4-component-architecture)
5. [State Management](#5-state-management)
6. [Storage Implementation](#6-storage-implementation)
7. [Chrome Extension Integration](#7-chrome-extension-integration)
8. [Build & Development](#8-build--development)
9. [Performance Optimization](#9-performance-optimization)
10. [Security Considerations](#10-security-considerations)
11. [Testing Strategy](#11-testing-strategy)

---

## 1. Technical Architecture

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Chrome Browser                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │         Chrome Extension (New Tab Override)       │  │
│  │                                                   │  │
│  │  ┌──────────────────────────────────────────┐   │  │
│  │  │         React Application                │   │  │
│  │  │  ┌────────────┐      ┌────────────────┐ │   │  │
│  │  │  │   UI       │      │  State         │ │   │  │
│  │  │  │ Components │◄────►│  Management    │ │   │  │
│  │  │  │            │      │  (Zustand)     │ │   │  │
│  │  │  └────────────┘      └────────┬───────┘ │   │  │
│  │  │                               │          │   │  │
│  │  │  ┌────────────────────────────▼───────┐ │   │  │
│  │  │  │        Service Layer              │ │   │  │
│  │  │  │  • ConfigService                  │ │   │  │
│  │  │  │  • BookmarkService                │ │   │  │
│  │  │  │  • SearchService                  │ │   │  │
│  │  │  │  • FaviconService                 │ │   │  │
│  │  │  └────────┬──────────────────┬───────┘ │   │  │
│  │  └───────────┼──────────────────┼─────────┘   │  │
│  │              │                  │              │  │
│  │              ▼                  ▼              │  │
│  │      ┌──────────────┐   ┌──────────────┐     │  │
│  │      │  localStorage│   │   Chrome     │     │  │
│  │      │              │   │  Bookmarks   │     │  │
│  │      │              │   │     API      │     │  │
│  │      └──────┬───────┘   └──────────────┘     │  │
│  └─────────────┼──────────────────────────────────┘  │
└────────────────┼─────────────────────────────────────┘
                 │
                 ▼
         ┌───────────────┐
         │   AWS S3      │
         │ (Future Sync) │
         └───────────────┘
```

### 1.2 Architecture Principles

**Local-First:**
- All data stored locally in browser
- Instant load, no network dependency
- Cloud sync is enhancement, not requirement

**Component-Based:**
- Modular React components
- Widget system allows easy extension
- Clear separation of concerns

**Type-Safe:**
- TypeScript throughout
- Strict mode enabled
- Runtime validation for external data

**Performance-First:**
- Minimal bundle size
- Code splitting for widgets
- Lazy loading where appropriate
- Optimized re-renders

---

## 2. Technology Stack

### 2.1 Core Technologies

**Frontend Framework:**
```
React 18.2+
- Concurrent features
- Automatic batching
- Hooks-based architecture
```

**Language:**
```
TypeScript 5.3+
- Strict mode enabled
- Path aliases configured
- Type-only imports
```

**Build Tool:**
```
Vite 5.0+
- Fast HMR
- Optimized production builds
- Chrome extension support via plugin
```

### 2.2 Key Libraries

**UI & Styling:**
```json
{
  "tailwindcss": "^3.4.0",           // Utility-first CSS
  "react-grid-layout": "^1.4.4",     // Drag & drop grid
  "lucide-react": "^0.300.0",        // Icon system
  "clsx": "^2.0.0"                   // Conditional classes
}
```

**State Management:**
```json
{
  "zustand": "^4.5.0",               // Lightweight state management
  "immer": "^10.0.0"                 // Immutable state updates
}
```

**Search & Utilities:**
```json
{
  "fuse.js": "^7.0.0",               // Fuzzy search
  "zod": "^3.22.0",                  // Runtime validation
  "date-fns": "^3.0.0"               // Date utilities
}
```

**Cloud Storage (Phase 2):**
```json
{
  "@aws-sdk/client-s3": "^3.490.0",  // S3 client
  "@aws-sdk/lib-storage": "^3.490.0" // Upload manager
}
```

**Development Tools:**
```json
{
  "@vitejs/plugin-react": "^4.2.0",
  "@crxjs/vite-plugin": "^2.0.0",    // Chrome extension plugin
  "vitest": "^1.0.0",                // Unit testing
  "@testing-library/react": "^14.0.0",
  "playwright": "^1.40.0",           // E2E testing
  "eslint": "^8.56.0",
  "prettier": "^3.1.0"
}
```

### 2.3 Browser APIs

**Chrome Extension APIs:**
- `chrome.storage.local` - Local storage API
- `chrome.bookmarks` - Bookmark access
- `chrome.tabs` - Open URLs in tabs
- `chrome.runtime` - Extension lifecycle

**Web APIs:**
- `localStorage` - Fallback storage
- `fetch` - Network requests (favicons, cloud sync)
- `IntersectionObserver` - Lazy loading
- `ResizeObserver` - Responsive layouts

---

## 3. Data Models & Schemas

### 3.1 TypeScript Interfaces

```typescript
// ============================================================================
// Configuration Types
// ============================================================================

interface Config {
  version: string;
  lastModified: string; // ISO 8601
  user: UserPreferences;
  layout: LayoutConfig;
  widgets: Widget[];
}

interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  backgroundColor?: string;
  backgroundImage?: string;
  gridColumns: number;
  rowHeight: number;
  gap: number;
}

interface LayoutConfig {
  breakpoints: {
    lg: number;  // Desktop
    md: number;  // Tablet
    sm: number;  // Mobile
  };
  cols: {
    lg: number;
    md: number;
    sm: number;
  };
}

// ============================================================================
// Widget Types
// ============================================================================

type WidgetType = 'search' | 'bookmarks' | 'quickAccess';

interface Widget {
  id: string;
  type: WidgetType;
  position: GridPosition;
  size: GridSize;
  config: WidgetConfig;
  visible: boolean;
}

interface GridPosition {
  x: number;  // Column position
  y: number;  // Row position
}

interface GridSize {
  w: number;  // Width in grid units
  h: number;  // Height in grid units
}

type WidgetConfig = SearchConfig | BookmarksConfig | QuickAccessConfig;

// ============================================================================
// Search Widget
// ============================================================================

interface SearchConfig {
  placeholder: string;
  maxResults: number;
  searchBookmarks: boolean;
  searchQuickAccess: boolean;
  debounceMs: number;
}

interface SearchResult {
  id: string;
  type: 'bookmark' | 'quickAccess';
  title: string;
  url: string;
  favicon?: string;
  matchScore: number;
}

// ============================================================================
// Bookmarks Widget
// ============================================================================

interface BookmarksConfig {
  syncEnabled: boolean;
  lastSyncTime?: string; // ISO 8601
  foldersToShow: string[]; // Chrome bookmark folder IDs
  displayStyle: 'list' | 'grid';
  showFolderStructure: boolean;
  expandedFolders: string[]; // IDs of expanded folders
}

interface BookmarkNode {
  id: string;
  title: string;
  url?: string;
  dateAdded?: number;
  parentId?: string;
  children?: BookmarkNode[];
  type: 'folder' | 'bookmark';
  favicon?: string;
}

// ============================================================================
// Quick Access Widget
// ============================================================================

interface QuickAccessConfig {
  links: QuickAccessLink[];
  displayStyle: 'list' | 'icon';
  iconsEnabled: boolean;
  showUrls: boolean; // For list layout
}

interface QuickAccessLink {
  id: string;
  title: string;
  url: string;
  icon?: string; // URL or data URI
  category?: string;
  order: number;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

// ============================================================================
// Favicon Cache
// ============================================================================

interface FaviconCache {
  [url: string]: {
    dataUri: string;
    fetchedAt: string; // ISO 8601
    expiresAt: string; // ISO 8601
  };
}
```

### 3.2 Zod Validation Schemas

```typescript
import { z } from 'zod';

// Validation schemas for runtime type checking
export const GridPositionSchema = z.object({
  x: z.number().min(0),
  y: z.number().min(0),
});

export const GridSizeSchema = z.object({
  w: z.number().min(1).max(24),
  h: z.number().min(1).max(12),
});

export const QuickAccessLinkSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(100),
  url: z.string().url(),
  icon: z.string().optional(),
  category: z.string().optional(),
  order: z.number().min(0),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const ConfigSchema = z.object({
  version: z.string(),
  lastModified: z.string().datetime(),
  user: z.object({
    theme: z.enum(['light', 'dark', 'auto']),
    backgroundColor: z.string().optional(),
    backgroundImage: z.string().optional(),
    gridColumns: z.number().min(4).max(24),
    rowHeight: z.number().min(50).max(200),
    gap: z.number().min(4).max(32),
  }),
  layout: z.object({
    breakpoints: z.object({
      lg: z.number(),
      md: z.number(),
      sm: z.number(),
    }),
    cols: z.object({
      lg: z.number(),
      md: z.number(),
      sm: z.number(),
    }),
  }),
  widgets: z.array(z.any()), // Detailed widget validation omitted for brevity
});
```

### 3.3 Default Configuration

```typescript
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
      position: { x: 0, y: 0 },
      size: { w: 12, h: 1 },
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
      position: { x: 0, y: 1 },
      size: { w: 6, h: 4 },
      config: {
        syncEnabled: true,
        foldersToShow: [],
        displayStyle: 'list',
        showFolderStructure: true,
        expandedFolders: [],
      },
      visible: true,
    },
    {
      id: 'quickaccess_default',
      type: 'quickAccess',
      position: { x: 6, y: 1 },
      size: { w: 6, h: 4 },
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
```

---

## 4. Component Architecture

### 4.1 Directory Structure

```
src/
├── components/
│   ├── grid/
│   │   ├── GridLayout.tsx              # Main grid container
│   │   ├── GridItem.tsx                # Individual grid item wrapper
│   │   └── useGridLayout.ts            # Grid layout hook
│   ├── widgets/
│   │   ├── base/
│   │   │   ├── Widget.tsx              # Base widget component
│   │   │   ├── WidgetHeader.tsx        # Reusable widget header
│   │   │   └── WidgetContent.tsx       # Reusable widget content
│   │   ├── SearchWidget/
│   │   │   ├── SearchWidget.tsx        # Main component
│   │   │   ├── SearchInput.tsx         # Search input field
│   │   │   ├── SearchDropdown.tsx      # Results dropdown
│   │   │   ├── SearchResult.tsx        # Individual result item
│   │   │   └── useSearch.ts            # Search logic hook
│   │   ├── BookmarksWidget/
│   │   │   ├── BookmarksWidget.tsx     # Main component
│   │   │   ├── BookmarkFolder.tsx      # Folder component
│   │   │   ├── BookmarkItem.tsx        # Bookmark item
│   │   │   ├── SyncButton.tsx          # Sync button
│   │   │   └── useBookmarks.ts         # Bookmarks hook
│   │   └── QuickAccessWidget/
│   │       ├── QuickAccessWidget.tsx   # Main component
│   │       ├── ListView.tsx            # List layout view
│   │       ├── IconView.tsx            # Icon grid view
│   │       ├── QuickAccessItem.tsx     # Single link item
│   │       ├── AddLinkModal.tsx        # Add/edit modal
│   │       └── useQuickAccess.ts       # Quick access hook
│   ├── settings/
│   │   ├── SettingsPanel.tsx           # Main settings panel
│   │   ├── GridSettings.tsx            # Grid configuration
│   │   ├── AppearanceSettings.tsx      # Theme & appearance
│   │   ├── CloudSyncSettings.tsx       # Cloud sync config
│   │   └── DataSettings.tsx            # Data management
│   ├── common/
│   │   ├── Button.tsx                  # Reusable button
│   │   ├── Input.tsx                   # Reusable input
│   │   ├── Modal.tsx                   # Modal component
│   │   ├── Tooltip.tsx                 # Tooltip component
│   │   ├── Spinner.tsx                 # Loading spinner
│   │   └── EmptyState.tsx              # Empty state component
│   └── layout/
│       ├── Header.tsx                  # Page header
│       ├── ThemeToggle.tsx             # Theme switcher
│       └── Container.tsx               # Main container
├── services/
│   ├── configService.ts                # Config save/load
│   ├── bookmarkService.ts              # Chrome bookmarks API
│   ├── searchService.ts                # Search implementation
│   ├── faviconService.ts               # Favicon fetching
│   ├── storageService.ts               # Storage abstraction
│   └── cloudSyncService.ts             # AWS S3 sync (future)
├── store/
│   ├── index.ts                        # Main store
│   ├── configSlice.ts                  # Config state
│   ├── widgetsSlice.ts                 # Widget state
│   ├── searchSlice.ts                  # Search state
│   └── types.ts                        # Store types
├── hooks/
│   ├── useConfig.ts                    # Config hook
│   ├── useWidgets.ts                   # Widgets hook
│   ├── useTheme.ts                     # Theme hook
│   ├── useDebounce.ts                  # Debounce hook
│   └── useLocalStorage.ts              # LocalStorage hook
├── utils/
│   ├── constants.ts                    # App constants
│   ├── defaults.ts                     # Default configs
│   ├── validation.ts                   # Validators
│   ├── storage.ts                      # Storage helpers
│   ├── url.ts                          # URL utilities
│   └── date.ts                         # Date utilities
├── types/
│   ├── config.ts                       # Config types
│   ├── widget.ts                       # Widget types
│   ├── bookmark.ts                     # Bookmark types
│   └── index.ts                        # Type exports
├── styles/
│   ├── globals.css                     # Global styles
│   ├── variables.css                   # CSS variables
│   └── themes.css                      # Theme styles
├── App.tsx                             # Root component
├── main.tsx                            # Entry point
└── vite-env.d.ts                       # Vite types
```

### 4.2 Key Component Patterns

**Widget Pattern:**
```typescript
// Base widget wrapper with common functionality
interface WidgetProps {
  id: string;
  title: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  onDragStart?: () => void;
  onDragEnd?: () => void;
}

const Widget: React.FC<WidgetProps> = ({
  id,
  title,
  icon,
  actions,
  children,
  onDragStart,
  onDragEnd,
}) => {
  return (
    <div className="widget" data-widget-id={id}>
      <WidgetHeader
        title={title}
        icon={icon}
        actions={actions}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      />
      <WidgetContent>{children}</WidgetContent>
    </div>
  );
};
```

**Service Pattern:**
```typescript
// Services are singleton classes with static methods
class ConfigService {
  private static readonly STORAGE_KEY = 'chrome-landing-config';

  static async load(): Promise<Config> {
    // Load from chrome.storage.local or localStorage
  }

  static async save(config: Config): Promise<void> {
    // Validate with Zod
    // Save to chrome.storage.local
    // Debounce writes
  }

  static async reset(): Promise<Config> {
    // Reset to default config
  }

  static validate(config: unknown): Config {
    // Runtime validation with Zod
  }
}
```

**Custom Hook Pattern:**
```typescript
// Hooks encapsulate logic and state
function useSearch(config: SearchConfig) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const debouncedQuery = useDebounce(query, config.debounceMs);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    const results = SearchService.search(debouncedQuery, config);
    setResults(results);
    setIsSearching(false);
  }, [debouncedQuery, config]);

  return { query, setQuery, results, isSearching };
}
```

---

## 5. State Management

### 5.1 Zustand Store Architecture

```typescript
// Main store with slices
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';

interface AppState {
  // Config slice
  config: Config;
  updateConfig: (updates: Partial<Config>) => void;
  resetConfig: () => void;

  // Widgets slice
  widgets: Widget[];
  updateWidget: (id: string, updates: Partial<Widget>) => void;
  updateWidgetPosition: (id: string, position: GridPosition) => void;
  updateWidgetConfig: (id: string, config: WidgetConfig) => void;

  // Search slice
  searchQuery: string;
  searchResults: SearchResult[];
  setSearchQuery: (query: string) => void;
  clearSearch: () => void;

  // UI slice
  settingsPanelOpen: boolean;
  toggleSettingsPanel: () => void;
  theme: 'light' | 'dark' | 'auto';
  setTheme: (theme: 'light' | 'dark' | 'auto') => void;
}

export const useStore = create<AppState>()(
  persist(
    immer((set) => ({
      // Initial state
      config: DEFAULT_CONFIG,
      widgets: DEFAULT_CONFIG.widgets,
      searchQuery: '',
      searchResults: [],
      settingsPanelOpen: false,
      theme: 'light',

      // Actions
      updateConfig: (updates) =>
        set((state) => {
          state.config = { ...state.config, ...updates };
        }),

      resetConfig: () =>
        set((state) => {
          state.config = DEFAULT_CONFIG;
          state.widgets = DEFAULT_CONFIG.widgets;
        }),

      updateWidget: (id, updates) =>
        set((state) => {
          const widget = state.widgets.find((w) => w.id === id);
          if (widget) {
            Object.assign(widget, updates);
          }
        }),

      updateWidgetPosition: (id, position) =>
        set((state) => {
          const widget = state.widgets.find((w) => w.id === id);
          if (widget) {
            widget.position = position;
          }
        }),

      updateWidgetConfig: (id, config) =>
        set((state) => {
          const widget = state.widgets.find((w) => w.id === id);
          if (widget) {
            widget.config = config;
          }
        }),

      setSearchQuery: (query) =>
        set((state) => {
          state.searchQuery = query;
        }),

      clearSearch: () =>
        set((state) => {
          state.searchQuery = '';
          state.searchResults = [];
        }),

      toggleSettingsPanel: () =>
        set((state) => {
          state.settingsPanelOpen = !state.settingsPanelOpen;
        }),

      setTheme: (theme) =>
        set((state) => {
          state.theme = theme;
        }),
    })),
    {
      name: 'chrome-landing-storage',
      partialize: (state) => ({
        config: state.config,
        widgets: state.widgets,
        theme: state.theme,
      }),
    }
  )
);
```

### 5.2 Selectors Pattern

```typescript
// Efficient selectors to prevent unnecessary re-renders
export const selectSearchWidget = (state: AppState) =>
  state.widgets.find((w) => w.type === 'search');

export const selectBookmarksWidget = (state: AppState) =>
  state.widgets.find((w) => w.type === 'bookmarks');

export const selectQuickAccessWidget = (state: AppState) =>
  state.widgets.find((w) => w.type === 'quickAccess');

export const selectVisibleWidgets = (state: AppState) =>
  state.widgets.filter((w) => w.visible);

export const selectTheme = (state: AppState) => {
  if (state.theme === 'auto') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return state.theme;
};
```

---

## 6. Storage Implementation

### 6.1 Storage Service

```typescript
/**
 * Unified storage service that abstracts storage backend
 * Uses chrome.storage.local in extension context, localStorage as fallback
 */
class StorageService {
  private static isExtension = typeof chrome !== 'undefined' && chrome.storage;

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
      (acc, key) => acc + localStorage.getItem(key)!.length,
      0
    );
    return {
      bytes: total,
      maxBytes: 5 * 1024 * 1024, // 5MB typical limit
    };
  }
}
```

### 6.2 Config Persistence

```typescript
/**
 * Config service with auto-save and debouncing
 */
class ConfigService {
  private static readonly STORAGE_KEY = 'chrome-landing-config';
  private static saveTimeout: NodeJS.Timeout | null = null;
  private static readonly DEBOUNCE_MS = 1000;

  /**
   * Load config from storage
   */
  static async load(): Promise<Config> {
    try {
      const stored = await StorageService.get<Config>(this.STORAGE_KEY);

      if (!stored) {
        // First time, save default config
        await this.save(DEFAULT_CONFIG);
        return DEFAULT_CONFIG;
      }

      // Validate stored config
      const validated = ConfigSchema.parse(stored);

      // Migrate if version mismatch
      if (validated.version !== DEFAULT_CONFIG.version) {
        return await this.migrate(validated);
      }

      return validated;
    } catch (error) {
      console.error('Failed to load config:', error);
      return DEFAULT_CONFIG;
    }
  }

  /**
   * Save config to storage (debounced)
   */
  static async save(config: Config): Promise<void> {
    // Clear existing timeout
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }

    // Debounce writes
    return new Promise((resolve, reject) => {
      this.saveTimeout = setTimeout(async () => {
        try {
          // Validate before saving
          const validated = ConfigSchema.parse(config);

          // Update timestamp
          validated.lastModified = new Date().toISOString();

          // Save to storage
          await StorageService.set(this.STORAGE_KEY, validated);

          resolve();
        } catch (error) {
          reject(error);
        }
      }, this.DEBOUNCE_MS);
    });
  }

  /**
   * Save immediately (bypass debounce)
   */
  static async saveImmediate(config: Config): Promise<void> {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
      this.saveTimeout = null;
    }

    const validated = ConfigSchema.parse(config);
    validated.lastModified = new Date().toISOString();
    await StorageService.set(this.STORAGE_KEY, validated);
  }

  /**
   * Migrate config to new version
   */
  private static async migrate(oldConfig: Config): Promise<Config> {
    // Migration logic here
    const migrated = { ...DEFAULT_CONFIG, ...oldConfig };
    migrated.version = DEFAULT_CONFIG.version;
    await this.saveImmediate(migrated);
    return migrated;
  }

  /**
   * Export config as JSON
   */
  static async export(): Promise<string> {
    const config = await this.load();
    return JSON.stringify(config, null, 2);
  }

  /**
   * Import config from JSON
   */
  static async import(json: string): Promise<Config> {
    const config = ConfigSchema.parse(JSON.parse(json));
    await this.saveImmediate(config);
    return config;
  }

  /**
   * Reset to default config
   */
  static async reset(): Promise<Config> {
    await this.saveImmediate(DEFAULT_CONFIG);
    return DEFAULT_CONFIG;
  }
}
```

### 6.3 Favicon Caching

```typescript
/**
 * Favicon service with local caching
 */
class FaviconService {
  private static readonly CACHE_KEY = 'favicon-cache';
  private static readonly CACHE_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
  private static cache: FaviconCache = {};

  /**
   * Initialize cache from storage
   */
  static async init(): Promise<void> {
    const stored = await StorageService.get<FaviconCache>(this.CACHE_KEY);
    if (stored) {
      this.cache = stored;
      // Clean expired entries
      await this.cleanExpired();
    }
  }

  /**
   * Get favicon for URL
   */
  static async getFavicon(url: string): Promise<string | null> {
    const domain = new URL(url).origin;

    // Check cache
    const cached = this.cache[domain];
    if (cached && new Date(cached.expiresAt) > new Date()) {
      return cached.dataUri;
    }

    // Fetch favicon
    try {
      const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
      const response = await fetch(faviconUrl);
      const blob = await response.blob();

      // Convert to data URI
      const dataUri = await this.blobToDataUri(blob);

      // Cache it
      this.cache[domain] = {
        dataUri,
        fetchedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + this.CACHE_DURATION_MS).toISOString(),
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
    await StorageService.set(this.CACHE_KEY, this.cache);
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
    await StorageService.remove(this.CACHE_KEY);
  }
}
```

---

## 7. Chrome Extension Integration

### 7.1 Manifest V3 Configuration

```json
{
  "manifest_version": 3,
  "name": "Custom Landing Page",
  "version": "1.0.0",
  "description": "Customizable landing page with drag-and-drop widgets",
  "permissions": [
    "bookmarks",
    "storage",
    "unlimitedStorage"
  ],
  "host_permissions": [
    "https://*/*"
  ],
  "chrome_url_overrides": {
    "newtab": "index.html"
  },
  "icons": {
    "16": "icons/icon-16.png",
    "32": "icons/icon-32.png",
    "48": "icons/icon-48.png",
    "128": "icons/icon-128.png"
  },
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon-16.png",
      "32": "icons/icon-32.png"
    }
  },
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'"
  }
}
```

### 7.2 Bookmarks API Integration

```typescript
/**
 * Service for interacting with Chrome Bookmarks API
 */
class BookmarkService {
  /**
   * Request bookmark permissions
   */
  static async requestPermission(): Promise<boolean> {
    if (!chrome?.bookmarks) {
      throw new Error('Bookmarks API not available');
    }
    return true; // Permission requested in manifest
  }

  /**
   * Fetch all bookmarks as tree
   */
  static async fetchBookmarks(): Promise<BookmarkNode[]> {
    if (!chrome?.bookmarks) {
      throw new Error('Bookmarks API not available');
    }

    const tree = await chrome.bookmarks.getTree();
    return this.transformBookmarkTree(tree);
  }

  /**
   * Transform Chrome bookmark tree to our format
   */
  private static transformBookmarkTree(
    nodes: chrome.bookmarks.BookmarkTreeNode[]
  ): BookmarkNode[] {
    return nodes.map((node) => ({
      id: node.id,
      title: node.title || 'Untitled',
      url: node.url,
      dateAdded: node.dateAdded,
      parentId: node.parentId,
      type: node.url ? 'bookmark' : 'folder',
      children: node.children
        ? this.transformBookmarkTree(node.children)
        : undefined,
    }));
  }

  /**
   * Get specific bookmark folder
   */
  static async getFolder(folderId: string): Promise<BookmarkNode> {
    const [folder] = await chrome.bookmarks.getSubTree(folderId);
    return this.transformBookmarkTree([folder])[0];
  }

  /**
   * Search bookmarks
   */
  static async searchBookmarks(query: string): Promise<BookmarkNode[]> {
    const results = await chrome.bookmarks.search(query);
    return this.transformBookmarkTree(results);
  }

  /**
   * Get bookmark by ID
   */
  static async getBookmark(id: string): Promise<BookmarkNode> {
    const [bookmark] = await chrome.bookmarks.get(id);
    return this.transformBookmarkTree([bookmark])[0];
  }
}
```

### 7.3 Extension Lifecycle

```typescript
/**
 * Extension initialization on install/update
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    // First install
    console.log('Extension installed');
    await ConfigService.save(DEFAULT_CONFIG);

    // Open welcome page (optional)
    // chrome.tabs.create({ url: 'welcome.html' });
  } else if (details.reason === 'update') {
    // Extension updated
    console.log('Extension updated');
    const config = await ConfigService.load();
    // Run migration if needed
  }
});

/**
 * Listen for bookmark changes (for auto-sync feature in Phase 2)
 */
chrome.bookmarks?.onCreated?.addListener((id, bookmark) => {
  console.log('Bookmark created:', bookmark);
  // Trigger sync if auto-sync enabled
});

chrome.bookmarks?.onRemoved?.addListener((id, removeInfo) => {
  console.log('Bookmark removed:', id);
  // Trigger sync if auto-sync enabled
});

chrome.bookmarks?.onChanged?.addListener((id, changeInfo) => {
  console.log('Bookmark changed:', id, changeInfo);
  // Trigger sync if auto-sync enabled
});
```

---

## 8. Build & Development

### 8.1 Vite Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import manifest from './manifest.json';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    crx({ manifest }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@services': path.resolve(__dirname, './src/services'),
      '@store': path.resolve(__dirname, './src/store'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@types': path.resolve(__dirname, './src/types'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        popup: 'popup.html',
      },
    },
    outDir: 'dist',
    sourcemap: true,
  },
  server: {
    port: 5173,
    strictPort: true,
    hmr: {
      port: 5173,
    },
  },
});
```

### 8.2 TypeScript Configuration

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@components/*": ["./src/components/*"],
      "@services/*": ["./src/services/*"],
      "@store/*": ["./src/store/*"],
      "@hooks/*": ["./src/hooks/*"],
      "@utils/*": ["./src/utils/*"],
      "@types/*": ["./src/types/*"]
    },
    "types": ["vite/client", "chrome"]
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 8.3 NPM Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,css}\"",
    "type-check": "tsc --noEmit",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:e2e": "playwright test",
    "clean": "rm -rf dist node_modules",
    "prepare": "husky install"
  }
}
```

### 8.4 Development Workflow

1. **Local Development:**
   ```bash
   npm run dev
   # Opens dev server at localhost:5173
   # Load unpacked extension from dist/ folder
   ```

2. **Build for Production:**
   ```bash
   npm run build
   # Creates optimized build in dist/
   # Ready to upload to Chrome Web Store
   ```

3. **Testing:**
   ```bash
   npm run test           # Unit tests
   npm run test:e2e       # E2E tests
   npm run lint           # Linting
   npm run type-check     # Type checking
   ```

---

## 9. Performance Optimization

### 9.1 Bundle Size Optimization

**Code Splitting:**
```typescript
// Lazy load widgets
const SearchWidget = lazy(() => import('@/components/widgets/SearchWidget'));
const BookmarksWidget = lazy(() => import('@/components/widgets/BookmarksWidget'));
const QuickAccessWidget = lazy(() => import('@/components/widgets/QuickAccessWidget'));

// Lazy load settings
const SettingsPanel = lazy(() => import('@/components/settings/SettingsPanel'));
```

**Tree Shaking:**
- Import only needed utilities
- Use named imports
- Avoid barrel exports for large libraries

**Bundle Analysis:**
```bash
npm run build -- --mode analyze
# Generates bundle size visualization
```

### 9.2 Render Optimization

**Memoization:**
```typescript
// Memoize expensive components
const BookmarkItem = memo(({ bookmark }: { bookmark: BookmarkNode }) => {
  // Component implementation
});

// Memoize expensive computations
const sortedLinks = useMemo(
  () => links.sort((a, b) => a.order - b.order),
  [links]
);

// Memoize callbacks
const handleClick = useCallback(() => {
  // Handler implementation
}, [/* dependencies */]);
```

**Virtual Scrolling:**
```typescript
// For long bookmark lists (100+ items)
import { useVirtualizer } from '@tanstack/react-virtual';

const BookmarkList = ({ bookmarks }: { bookmarks: BookmarkNode[] }) => {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: bookmarks.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40, // Row height
  });

  return (
    <div ref={parentRef} style={{ height: '400px', overflow: 'auto' }}>
      <div style={{ height: `${virtualizer.getTotalSize()}px` }}>
        {virtualizer.getVirtualItems().map((virtualRow) => (
          <BookmarkItem
            key={virtualRow.index}
            bookmark={bookmarks[virtualRow.index]}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualRow.start}px)`,
            }}
          />
        ))}
      </div>
    </div>
  );
};
```

### 9.3 Load Time Optimization

**Critical CSS:**
- Inline critical CSS
- Load non-critical CSS asynchronously

**Resource Hints:**
```html
<!-- Preconnect to favicon providers -->
<link rel="preconnect" href="https://www.google.com">
<link rel="dns-prefetch" href="https://www.google.com">
```

**Caching Strategy:**
- Cache favicons for 7 days
- Cache config in memory
- Debounce config writes
- Use service worker for assets (future)

### 9.4 Search Performance

```typescript
// Optimize search with Web Worker (future enhancement)
class SearchService {
  private static fuse: Fuse<SearchableItem> | null = null;

  static buildIndex(items: SearchableItem[]): void {
    this.fuse = new Fuse(items, {
      keys: ['title', 'url'],
      threshold: 0.3,
      ignoreLocation: true,
      minMatchCharLength: 2,
    });
  }

  static search(query: string, limit: number = 10): SearchResult[] {
    if (!this.fuse || !query) return [];

    const results = this.fuse.search(query, { limit });
    return results.map((r) => ({
      ...r.item,
      matchScore: r.score || 0,
    }));
  }
}
```

---

## 10. Security Considerations

### 10.1 Content Security Policy

```json
{
  "content_security_policy": {
    "extension_pages": "script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://www.google.com https://s3.amazonaws.com;"
  }
}
```

### 10.2 Input Validation

```typescript
// Validate all user inputs
class ValidationService {
  /**
   * Validate URL
   */
  static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Sanitize title
   */
  static sanitizeTitle(title: string): string {
    return title
      .replace(/[<>]/g, '') // Remove HTML tags
      .trim()
      .slice(0, 100); // Max length
  }

  /**
   * Validate icon data URI
   */
  static isValidIconDataUri(dataUri: string): boolean {
    return /^data:image\/(png|jpeg|jpg|gif|svg\+xml);base64,/.test(dataUri);
  }
}
```

### 10.3 XSS Prevention

- Use React's built-in XSS protection
- Never use `dangerouslySetInnerHTML`
- Sanitize all user inputs
- Validate URLs before opening
- Use CSP to restrict inline scripts

### 10.4 Data Privacy

```typescript
/**
 * No tracking, no analytics by default
 * All data stays local or in user's AWS account
 */
class PrivacyService {
  /**
   * Export all user data
   */
  static async exportUserData(): Promise<string> {
    const config = await ConfigService.load();
    const cache = await StorageService.get('favicon-cache');

    return JSON.stringify({
      config,
      cache,
      exportedAt: new Date().toISOString(),
    }, null, 2);
  }

  /**
   * Delete all user data
   */
  static async deleteAllData(): Promise<void> {
    await StorageService.clear();
    await FaviconService.clearCache();
  }
}
```

---

## 11. Testing Strategy

### 11.1 Unit Tests (Vitest)

```typescript
// Example: ConfigService tests
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ConfigService } from '@/services/configService';
import { DEFAULT_CONFIG } from '@/utils/defaults';

describe('ConfigService', () => {
  beforeEach(() => {
    // Clear storage before each test
    vi.clearAllMocks();
  });

  it('should load default config on first run', async () => {
    const config = await ConfigService.load();
    expect(config).toEqual(DEFAULT_CONFIG);
  });

  it('should save and load config', async () => {
    const testConfig = { ...DEFAULT_CONFIG, user: { ...DEFAULT_CONFIG.user, theme: 'light' } };
    await ConfigService.save(testConfig);

    const loaded = await ConfigService.load();
    expect(loaded.user.theme).toBe('light');
  });

  it('should validate config on load', async () => {
    const invalidConfig = { ...DEFAULT_CONFIG, version: null };
    await expect(ConfigService.save(invalidConfig)).rejects.toThrow();
  });

  it('should migrate old config versions', async () => {
    const oldConfig = { ...DEFAULT_CONFIG, version: '0.9.0' };
    const migrated = await ConfigService.migrate(oldConfig);
    expect(migrated.version).toBe(DEFAULT_CONFIG.version);
  });
});

// Example: SearchService tests
describe('SearchService', () => {
  it('should find exact matches', () => {
    const items = [
      { id: '1', title: 'GitHub', url: 'https://github.com', type: 'bookmark' },
      { id: '2', title: 'Gmail', url: 'https://gmail.com', type: 'bookmark' },
    ];

    SearchService.buildIndex(items);
    const results = SearchService.search('GitHub');

    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('GitHub');
  });

  it('should find fuzzy matches', () => {
    const items = [
      { id: '1', title: 'GitHub', url: 'https://github.com', type: 'bookmark' },
    ];

    SearchService.buildIndex(items);
    const results = SearchService.search('git');

    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('GitHub');
  });

  it('should limit results', () => {
    const items = Array.from({ length: 20 }, (_, i) => ({
      id: `${i}`,
      title: `Item ${i}`,
      url: `https://example.com/${i}`,
      type: 'bookmark' as const,
    }));

    SearchService.buildIndex(items);
    const results = SearchService.search('Item', 5);

    expect(results).toHaveLength(5);
  });
});
```

### 11.2 Component Tests (React Testing Library)

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { QuickAccessWidget } from '@/components/widgets/QuickAccessWidget';

describe('QuickAccessWidget', () => {
  it('should render empty state', () => {
    render(<QuickAccessWidget config={{ links: [], displayStyle: 'list' }} />);
    expect(screen.getByText(/add link/i)).toBeInTheDocument();
  });

  it('should render links in list mode', () => {
    const links = [
      { id: '1', title: 'GitHub', url: 'https://github.com', order: 0 },
      { id: '2', title: 'Gmail', url: 'https://gmail.com', order: 1 },
    ];

    render(<QuickAccessWidget config={{ links, displayStyle: 'list' }} />);
    expect(screen.getByText('GitHub')).toBeInTheDocument();
    expect(screen.getByText('Gmail')).toBeInTheDocument();
  });

  it('should toggle between list and icon views', () => {
    const { rerender } = render(
      <QuickAccessWidget config={{ links: [], displayStyle: 'list' }} />
    );

    expect(screen.getByTestId('list-view')).toBeInTheDocument();

    rerender(<QuickAccessWidget config={{ links: [], displayStyle: 'icon' }} />);
    expect(screen.getByTestId('icon-view')).toBeInTheDocument();
  });

  it('should open add link modal', () => {
    render(<QuickAccessWidget config={{ links: [], displayStyle: 'list' }} />);

    fireEvent.click(screen.getByText(/add link/i));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
```

### 11.3 E2E Tests (Playwright)

```typescript
import { test, expect } from '@playwright/test';

test.describe('Chrome Landing Page', () => {
  test('should load default layout on first visit', async ({ page }) => {
    await page.goto('/');

    // Check for search widget
    await expect(page.locator('input[placeholder*="Search"]')).toBeVisible();

    // Check for bookmarks widget
    await expect(page.locator('text=Bookmarks')).toBeVisible();

    // Check for quick access widget
    await expect(page.locator('text=Quick Access')).toBeVisible();
  });

  test('should search bookmarks', async ({ page }) => {
    await page.goto('/');

    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill('github');

    // Wait for dropdown
    await expect(page.locator('[data-testid="search-dropdown"]')).toBeVisible();

    // Check for results
    await expect(page.locator('text=GitHub')).toBeVisible();
  });

  test('should add quick access link', async ({ page }) => {
    await page.goto('/');

    // Click add link button
    await page.click('text=Add Link');

    // Fill form
    await page.fill('input[name="url"]', 'https://example.com');
    await page.fill('input[name="title"]', 'Example');

    // Submit
    await page.click('button[type="submit"]');

    // Verify link added
    await expect(page.locator('text=Example')).toBeVisible();
  });

  test('should drag and drop widget', async ({ page }) => {
    await page.goto('/');

    const widget = page.locator('[data-widget-id="bookmarks_default"]');
    const bounds = await widget.boundingBox();

    if (bounds) {
      // Drag widget
      await page.mouse.move(bounds.x + 50, bounds.y + 10);
      await page.mouse.down();
      await page.mouse.move(bounds.x + 200, bounds.y + 200);
      await page.mouse.up();

      // Verify position changed
      const newBounds = await widget.boundingBox();
      expect(newBounds?.x).not.toBe(bounds.x);
    }
  });

  test('should toggle theme', async ({ page }) => {
    await page.goto('/');

    // Click theme toggle
    await page.click('[aria-label="Toggle theme"]');

    // Verify theme changed
    const html = page.locator('html');
    await expect(html).toHaveClass(/light/);
  });
});
```

### 11.4 Test Coverage Goals

- **Unit Tests:** 80%+ coverage
- **Component Tests:** All user-facing components
- **E2E Tests:** Critical user paths
- **Integration Tests:** Service layer interactions

---

## Appendix A: Performance Benchmarks

### Target Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Initial Load | <500ms | Time to interactive |
| Search Response | <100ms | Keystroke to results |
| Bookmark Sync | <2s | API call to display |
| Widget Drag | 60fps | Animation frame rate |
| Bundle Size | <300KB | Gzipped JS + CSS |
| Memory Usage | <50MB | Chrome DevTools |

---

## Appendix B: Browser Compatibility

### Minimum Requirements

- **Chrome:** Version 90+
- **Edge:** Version 90+ (Chromium-based)
- **Brave:** Version 1.25+
- **Opera:** Version 76+

### Feature Detection

```typescript
// Check for required APIs
const REQUIRED_APIS = {
  storage: typeof chrome?.storage !== 'undefined',
  bookmarks: typeof chrome?.bookmarks !== 'undefined',
  localStorage: typeof localStorage !== 'undefined',
} as const;

function checkCompatibility(): boolean {
  return Object.values(REQUIRED_APIS).every(Boolean);
}

if (!checkCompatibility()) {
  console.error('Browser not supported');
  // Show error message to user
}
```

---

**Document Version:** 1.0
**Last Updated:** 2025-11-08
**Status:** Ready for Implementation
