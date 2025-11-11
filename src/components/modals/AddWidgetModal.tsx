import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Search, Bookmark, Zap } from 'lucide-react';
import EmojiPicker from '@/components/common/EmojiPicker';
import FolderSelectorModal from '@/components/modals/FolderSelectorModal';
import BookmarkService from '@/services/bookmarkService';
import { useStore } from '@/store';
import type { WidgetType, Widget, SearchConfig, BookmarksConfig, QuickAccessConfig } from '@/types';

interface Props {
  onClose: () => void;
  onAdd: (widget: Widget) => void;
}

const WIDGET_TYPES: {
  type: WidgetType;
  label: string;
  icon: React.ReactNode;
  description: string;
  defaultSize: { w: number; h: number };
}[] = [
  {
    type: 'search',
    label: 'Search',
    icon: <Search size={24} />,
    description: 'Search across bookmarks and quick access links',
    defaultSize: { w: 12, h: 1 },
  },
  {
    type: 'bookmarks',
    label: 'Bookmarks',
    icon: <Bookmark size={24} />,
    description: 'Sync and display Chrome bookmarks',
    defaultSize: { w: 6, h: 4 },
  },
  {
    type: 'quickAccess',
    label: 'Quick Access',
    icon: <Zap size={24} />,
    description: 'Custom links with icon or list layout',
    defaultSize: { w: 6, h: 4 },
  },
];

const DEFAULT_CONFIGS: Record<WidgetType, SearchConfig | BookmarksConfig | QuickAccessConfig> = {
  search: {
    placeholder: 'Search bookmarks and quick access...',
    maxResults: 10,
    searchBookmarks: true,
    searchQuickAccess: true,
    debounceMs: 300,
  },
  bookmarks: {
    syncEnabled: true,
    foldersToShow: [],
    displayStyle: 'list',
    showFolderStructure: true,
    expandedFolders: [],
  },
  quickAccess: {
    links: [],
    displayStyle: 'list',
    iconsEnabled: true,
    showUrls: true,
  },
};

export default function AddWidgetModal({ onClose, onAdd }: Props) {
  const [selectedType, setSelectedType] = useState<WidgetType | null>(null);
  const [widgetName, setWidgetName] = useState('');
  const [widgetEmoji, setWidgetEmoji] = useState('📌');
  const [showFolderSelector, setShowFolderSelector] = useState(false);
  const [selectedFolders, setSelectedFolders] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const bookmarks = useStore((state) => state.bookmarks);
  const setBookmarks = useStore((state) => state.setBookmarks);

  // Set default emoji when widget type is selected
  useEffect(() => {
    if (selectedType) {
      const defaultEmojis: Record<WidgetType, string> = {
        search: '🔍',
        bookmarks: '📚',
        quickAccess: '⭐',
      };
      setWidgetEmoji(defaultEmojis[selectedType]);
    }
  }, [selectedType]);

  const handleSync = async () => {
    if (!BookmarkService.isAvailable()) {
      alert('Bookmarks API not available. Please use this extension in Chrome.');
      return;
    }

    setIsSyncing(true);

    try {
      const fetchedBookmarks = await BookmarkService.fetchBookmarks();
      setBookmarks(fetchedBookmarks);
    } catch (error) {
      console.error('Failed to sync bookmarks:', error);
      alert(`Failed to sync bookmarks: ${error}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAdd = async () => {
    if (!selectedType || !widgetName.trim() || !widgetEmoji.trim()) return;

    // For bookmarks widget, show folder selector
    if (selectedType === 'bookmarks') {
      // Sync bookmarks if not already synced
      if (bookmarks.length === 0) {
        await handleSync();
      }
      setShowFolderSelector(true);
      return;
    }

    // For other widget types, create immediately
    createWidget([]);
  };

  const createWidget = (foldersToShow: string[]) => {
    if (!selectedType) return;

    const widgetTypeConfig = WIDGET_TYPES.find((w) => w.type === selectedType);
    if (!widgetTypeConfig) return;

    let config = DEFAULT_CONFIGS[selectedType];

    // For bookmarks widget, set selected folders
    if (selectedType === 'bookmarks') {
      config = {
        ...config,
        foldersToShow,
      } as BookmarksConfig;
    }

    const newWidget: Widget = {
      id: `${selectedType}_${Date.now()}`,
      type: selectedType,
      name: widgetName.trim(),
      emoji: widgetEmoji.trim(),
      position: { x: 0, y: 0 },
      size: widgetTypeConfig.defaultSize,
      config,
      visible: true,
    };

    onAdd(newWidget);
    onClose();
  };

  const handleFolderSelectionSave = (folderIds: string[]) => {
    setSelectedFolders(folderIds);
    setShowFolderSelector(false);
    createWidget(folderIds);
  };

  const selectedWidgetType = WIDGET_TYPES.find((w) => w.type === selectedType);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: 'var(--modal-overlay)' }}
      onClick={onClose}
    >
      <div
        className="rounded-xl border p-6 max-w-md w-full"
        style={{
          backgroundColor: 'var(--modal-bg)',
          borderColor: 'var(--modal-border)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold" style={{ color: 'var(--modal-text)' }}>
            Add New Widget
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-opacity-50 transition-all"
            style={{ color: 'var(--modal-text-secondary)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Widget Type Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-3" style={{ color: 'var(--modal-text)' }}>
            Widget Type
          </label>
          <div className="space-y-2">
            {WIDGET_TYPES.map((widgetType) => (
              <button
                key={widgetType.type}
                onClick={() => setSelectedType(widgetType.type)}
                className="w-full p-4 rounded-lg border transition-all text-left flex items-start gap-3"
                style={{
                  backgroundColor: selectedType === widgetType.type ? 'var(--accent)' : 'transparent',
                  borderColor: selectedType === widgetType.type ? 'var(--accent)' : 'var(--modal-border)',
                  color: selectedType === widgetType.type ? '#fff' : 'var(--modal-text)',
                }}
              >
                <div className="flex-shrink-0 mt-1">{widgetType.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium mb-1">{widgetType.label}</div>
                  <div
                    className="text-sm"
                    style={{
                      color: selectedType === widgetType.type ? 'rgba(255, 255, 255, 0.8)' : 'var(--modal-text-secondary)',
                    }}
                  >
                    {widgetType.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Widget Name */}
        {selectedType && (
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--modal-text)' }}>
              Widget Name
            </label>
            <input
              type="text"
              value={widgetName}
              onChange={(e) => setWidgetName(e.target.value)}
              placeholder={`e.g., "${selectedWidgetType?.label}"`}
              className="input"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && widgetName.trim() && widgetEmoji.trim()) {
                  handleAdd();
                }
              }}
            />
          </div>
        )}

        {/* Widget Emoji */}
        {selectedType && (
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--modal-text)' }}>
              Widget Icon
            </label>
            <EmojiPicker value={widgetEmoji} onChange={setWidgetEmoji} />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">
            Cancel
          </button>
          <button
            onClick={handleAdd}
            disabled={!selectedType || !widgetName.trim() || !widgetEmoji.trim() || isSyncing}
            className="btn-primary flex-1"
            style={{
              opacity: !selectedType || !widgetName.trim() || !widgetEmoji.trim() || isSyncing ? 0.5 : 1,
              cursor: !selectedType || !widgetName.trim() || !widgetEmoji.trim() || isSyncing ? 'not-allowed' : 'pointer',
            }}
          >
            {isSyncing ? 'Syncing...' : selectedType === 'bookmarks' ? 'Next' : 'Add Widget'}
          </button>
        </div>
      </div>

      {/* Folder Selector Modal for Bookmarks */}
      {showFolderSelector && createPortal(
        <FolderSelectorModal
          bookmarkTree={bookmarks}
          selectedFolders={selectedFolders}
          onSave={handleFolderSelectionSave}
          onClose={() => setShowFolderSelector(false)}
        />,
        document.body
      )}
    </div>
  );
}
