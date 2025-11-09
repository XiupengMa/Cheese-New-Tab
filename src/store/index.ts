import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type {
  Config,
  Widget,
  GridPosition,
  WidgetConfig,
  SearchResult,
  BookmarkNode,
} from '@/types';
import ConfigService from '@/services/configService';
import StorageService from '@/services/storageService';
import { DEFAULT_CONFIG, STORAGE_KEYS } from '@/utils/defaults';

interface AppState {
  // Config
  config: Config;
  isLoading: boolean;

  // Widgets
  widgets: Widget[];

  // Search
  searchQuery: string;
  searchResults: SearchResult[];

  // Bookmarks
  bookmarks: BookmarkNode[];

  // UI
  settingsPanelOpen: boolean;

  // Actions
  loadConfig: () => Promise<void>;
  updateConfig: (updates: Partial<Config['user']>) => Promise<void>;
  resetConfig: () => Promise<void>;

  updateWidget: (id: string, updates: Partial<Widget>) => void;
  updateWidgetPosition: (id: string, position: GridPosition) => void;
  updateWidgetSize: (id: string, size: { w: number; h: number }) => void;
  updateWidgetConfig: (id: string, config: Partial<WidgetConfig>) => void;
  addWidget: (widget: Widget) => void;
  removeWidget: (id: string) => void;

  setSearchQuery: (query: string) => void;
  setSearchResults: (results: SearchResult[]) => void;
  clearSearch: () => void;

  setBookmarks: (bookmarks: BookmarkNode[]) => void;

  toggleSettingsPanel: () => void;
  setSettingsPanelOpen: (open: boolean) => void;
}

export const useStore = create<AppState>()(
  immer((set, get) => ({
    // Initial state
    config: DEFAULT_CONFIG,
    isLoading: true,
    widgets: DEFAULT_CONFIG.widgets,
    searchQuery: '',
    searchResults: [],
    bookmarks: [],
    settingsPanelOpen: false,

    // Load config from storage
    loadConfig: async () => {
      set({ isLoading: true });
      try {
        const config = await ConfigService.load();

        // Load bookmarks from storage
        const storedBookmarks = await StorageService.get<BookmarkNode[]>(STORAGE_KEYS.BOOKMARKS);

        set({
          config,
          widgets: config.widgets,
          bookmarks: storedBookmarks || [],
          isLoading: false,
        });
      } catch (error) {
        console.error('Failed to load config:', error);
        set({ isLoading: false });
      }
    },

    // Update user preferences
    updateConfig: async (updates) => {
      const state = get();
      const newConfig = {
        ...state.config,
        user: { ...state.config.user, ...updates },
      };

      set({ config: newConfig });
      await ConfigService.save(newConfig);
    },

    // Reset to default
    resetConfig: async () => {
      const config = await ConfigService.reset();
      set({
        config,
        widgets: config.widgets,
      });
    },

    // Update widget
    updateWidget: (id, updates) => {
      set((state) => {
        const widget = state.widgets.find((w) => w.id === id);
        if (widget) {
          Object.assign(widget, updates);
        }
        state.config.widgets = state.widgets;
      });
      // Save after state is updated
      const currentState = get();
      ConfigService.save(currentState.config);
    },

    // Update widget position
    updateWidgetPosition: (id, position) => {
      set((state) => {
        const widget = state.widgets.find((w) => w.id === id);
        if (widget) {
          widget.position = position;
        }
        state.config.widgets = state.widgets;
      });
      // Save after state is updated
      const currentState = get();
      ConfigService.save(currentState.config);
    },

    // Update widget size
    updateWidgetSize: (id, size) => {
      set((state) => {
        const widget = state.widgets.find((w) => w.id === id);
        if (widget) {
          widget.size = size;
        }
        state.config.widgets = state.widgets;
      });
      // Save after state is updated
      const currentState = get();
      ConfigService.save(currentState.config);
    },

    // Update widget config
    updateWidgetConfig: (id, config) => {
      set((state) => {
        const widget = state.widgets.find((w) => w.id === id);
        if (widget) {
          widget.config = { ...widget.config, ...config } as WidgetConfig;
        }
        state.config.widgets = state.widgets;
      });
      // Save after state is updated
      const currentState = get();
      ConfigService.save(currentState.config);
    },

    // Add new widget
    addWidget: (widget) => {
      set((state) => {
        state.widgets.push(widget);
        state.config.widgets = state.widgets;
      });
      // Save after state is updated
      const currentState = get();
      ConfigService.save(currentState.config);
    },

    // Remove widget
    removeWidget: (id) => {
      set((state) => {
        state.widgets = state.widgets.filter((w) => w.id !== id);
        state.config.widgets = state.widgets;
      });
      // Save after state is updated
      const currentState = get();
      ConfigService.save(currentState.config);
    },

    // Search actions
    setSearchQuery: (query) => set({ searchQuery: query }),

    setSearchResults: (results) => set({ searchResults: results }),

    clearSearch: () =>
      set({
        searchQuery: '',
        searchResults: [],
      }),

    // Bookmarks actions
    setBookmarks: (bookmarks) => {
      set({ bookmarks });
      // Save bookmarks to storage
      StorageService.set(STORAGE_KEYS.BOOKMARKS, bookmarks);
    },

    // UI actions
    toggleSettingsPanel: () =>
      set((state) => ({
        settingsPanelOpen: !state.settingsPanelOpen,
      })),

    setSettingsPanelOpen: (open) => set({ settingsPanelOpen: open }),
  }))
);

// Selectors
export const selectSearchWidget = (state: AppState) =>
  state.widgets.find((w) => w.type === 'search');

export const selectBookmarksWidget = (state: AppState) =>
  state.widgets.find((w) => w.type === 'bookmarks');

export const selectQuickAccessWidget = (state: AppState) =>
  state.widgets.find((w) => w.type === 'quickAccess');

export const selectVisibleWidgets = (state: AppState) =>
  state.widgets.filter((w) => w.visible);

export const selectTheme = (state: AppState) => {
  if (state.config.user.theme === 'auto') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return state.config.user.theme;
};
