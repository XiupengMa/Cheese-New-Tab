import type { Config } from '@/types';
import StorageService from './storageService';
import { DEFAULT_CONFIG, STORAGE_KEYS } from '@/utils/defaults';

/**
 * Config service with auto-save and debouncing
 */
class ConfigService {
  private static saveTimeout: number | null = null;
  private static readonly DEBOUNCE_MS = 1000;

  /**
   * Load config from storage
   */
  static async load(): Promise<Config> {
    try {
      const stored = await StorageService.get<Config>(STORAGE_KEYS.CONFIG);

      if (!stored) {
        // First time, save default config
        await this.saveImmediate(DEFAULT_CONFIG);
        return DEFAULT_CONFIG;
      }

      // Validate and fix widgets if needed
      if (!Array.isArray(stored.widgets)) {
        stored.widgets = DEFAULT_CONFIG.widgets;
      } else {
        // Ensure all widgets have name and emoji fields
        stored.widgets = stored.widgets.map((widget: any) => {
          if (!widget.name) {
            const typeNames: Record<string, string> = {
              search: 'Search',
              bookmarks: 'Bookmarks',
              quickAccess: 'Quick Access',
            };
            widget.name = typeNames[widget.type] || widget.type;
          }
          if (!widget.emoji) {
            const typeEmojis: Record<string, string> = {
              search: '🔍',
              bookmarks: '📚',
              quickAccess: '⭐',
            };
            widget.emoji = typeEmojis[widget.type] || '📌';
          }

          // Ensure bookmark widgets have displayStyle and expandedFolders
          if (widget.type === 'bookmarks' && widget.config) {
            if (!widget.config.displayStyle) {
              widget.config.displayStyle = 'list';
            }
            if (!Array.isArray(widget.config.expandedFolders)) {
              widget.config.expandedFolders = [];
            }
            if (widget.config.currentFolderId === undefined) {
              widget.config.currentFolderId = null;
            }
            if (!Array.isArray(widget.config.breadcrumbs)) {
              widget.config.breadcrumbs = [];
            }
          }

          return widget;
        });
      }

      // Migrate if version mismatch
      if (stored.version !== DEFAULT_CONFIG.version) {
        return await this.migrate(stored);
      }

      return stored;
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
          // Update timestamp
          const updated = {
            ...config,
            lastModified: new Date().toISOString(),
          };

          // Save to storage
          await StorageService.set(STORAGE_KEYS.CONFIG, updated);
          resolve();
        } catch (error) {
          console.error('Failed to save config:', error);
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

    const updated = {
      ...config,
      lastModified: new Date().toISOString(),
    };

    await StorageService.set(STORAGE_KEYS.CONFIG, updated);
  }

  /**
   * Migrate config to new version
   */
  private static async migrate(oldConfig: Config): Promise<Config> {
    // Ensure widgets have name and emoji fields (add if missing)
    const migratedWidgets = Array.isArray(oldConfig.widgets)
      ? oldConfig.widgets.map((widget: any) => {
          if (!widget.name) {
            // Add default name based on type
            const typeNames: Record<string, string> = {
              search: 'Search',
              bookmarks: 'Bookmarks',
              quickAccess: 'Quick Access',
            };
            widget.name = typeNames[widget.type] || widget.type;
          }
          if (!widget.emoji) {
            // Add default emoji based on type
            const typeEmojis: Record<string, string> = {
              search: '🔍',
              bookmarks: '📚',
              quickAccess: '⭐',
            };
            widget.emoji = typeEmojis[widget.type] || '📌';
          }

          // Ensure bookmark widgets have displayStyle and expandedFolders
          if (widget.type === 'bookmarks' && widget.config) {
            if (!widget.config.displayStyle) {
              widget.config.displayStyle = 'list';
            }
            if (!Array.isArray(widget.config.expandedFolders)) {
              widget.config.expandedFolders = [];
            }
            if (widget.config.currentFolderId === undefined) {
              widget.config.currentFolderId = null;
            }
            if (!Array.isArray(widget.config.breadcrumbs)) {
              widget.config.breadcrumbs = [];
            }
          }

          return widget;
        })
      : DEFAULT_CONFIG.widgets;

    // Merge user preferences but keep default structure
    const migrated: Config = {
      ...DEFAULT_CONFIG,
      user: { ...DEFAULT_CONFIG.user, ...oldConfig.user },
      widgets: migratedWidgets,
      version: DEFAULT_CONFIG.version,
      lastModified: new Date().toISOString(),
    };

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
    const config = JSON.parse(json) as Config;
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

export default ConfigService;
