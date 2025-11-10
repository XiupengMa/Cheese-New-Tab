// ============================================================================
// Configuration Types
// ============================================================================

export interface Config {
  version: string;
  lastModified: string; // ISO 8601
  user: UserPreferences;
  layout: LayoutConfig;
  widgets: Widget[];
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  backgroundColor?: string;
  backgroundImage?: string;
  gridColumns: number;
  rowHeight: number;
  gap: number;
}

export interface LayoutConfig {
  breakpoints: {
    lg: number;
    md: number;
    sm: number;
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

export type WidgetType = 'search' | 'bookmarks' | 'quickAccess';

export interface Widget {
  id: string;
  type: WidgetType;
  name: string;
  emoji: string;
  position: GridPosition;
  size: GridSize;
  config: WidgetConfig;
  visible: boolean;
}

export interface GridPosition {
  x: number;
  y: number;
}

export interface GridSize {
  w: number;
  h: number;
}

export type WidgetConfig = SearchConfig | BookmarksConfig | QuickAccessConfig;

// ============================================================================
// Search Widget
// ============================================================================

export interface SearchConfig {
  placeholder: string;
  maxResults: number;
  searchBookmarks: boolean;
  searchQuickAccess: boolean;
  debounceMs: number;
}

export interface SearchResult {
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

export interface BookmarksConfig {
  syncEnabled: boolean;
  lastSyncTime?: string;
  foldersToShow: string[];
  displayStyle: 'list' | 'grid';
  showFolderStructure: boolean;
  expandedFolders: string[];
  currentFolderId?: string | null;
  breadcrumbs?: { id: string; title: string }[];
  iconSize?: number; // Icon size in pixels for grid view
}

export interface BookmarkNode {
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

export interface QuickAccessConfig {
  links: QuickAccessLink[];
  displayStyle: 'list' | 'icon';
  iconsEnabled: boolean;
  showUrls: boolean;
  iconSize?: number; // Icon size in pixels for icon view
}

export interface QuickAccessLink {
  id: string;
  title: string;
  url: string;
  icon?: string;
  category?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Favicon Cache
// ============================================================================

export interface FaviconCache {
  [url: string]: {
    dataUri: string;
    fetchedAt: string;
    expiresAt: string;
  };
}
