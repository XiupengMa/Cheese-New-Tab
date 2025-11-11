import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { RefreshCw, ChevronRight, ChevronDown, Folder, ExternalLink, Trash2, Settings, List, Grid, Home, ZoomIn, ZoomOut } from 'lucide-react';
import { useStore } from '@/store';
import BookmarkService from '@/services/bookmarkService';
import Favicon from '@/components/common/Favicon';
import FolderSelectorModal from '@/components/modals/FolderSelectorModal';
import { ICON_SIZE_CONSTRAINTS } from '@/utils/constants';
import type { Widget, BookmarksConfig, BookmarkNode } from '@/types';

interface Props {
  widget: Widget;
}

export default function BookmarksWidget({ widget }: Props) {
  const config = widget.config as BookmarksConfig;
  const [isSyncing, setIsSyncing] = useState(false);
  const [showFolderSelector, setShowFolderSelector] = useState(false);
  const [displayedBookmarks, setDisplayedBookmarks] = useState<BookmarkNode[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(config.currentFolderId ?? null);
  const [breadcrumbs, setBreadcrumbs] = useState<{ id: string; title: string }[]>(config.breadcrumbs ?? []);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(widget.name);

  const bookmarks = useStore((state) => state.bookmarks);
  const setBookmarks = useStore((state) => state.setBookmarks);
  const updateWidget = useStore((state) => state.updateWidget);
  const updateWidgetConfig = useStore((state) => state.updateWidgetConfig);
  const removeWidget = useStore((state) => state.removeWidget);

  // Filter bookmarks based on selected folders
  useEffect(() => {
    if (bookmarks.length > 0) {
      const filtered = BookmarkService.filterByFolders(bookmarks, config.foldersToShow);
      setDisplayedBookmarks(filtered);
    } else {
      setDisplayedBookmarks([]);
    }
  }, [bookmarks, config.foldersToShow]);

  const handleSync = async () => {
    if (!BookmarkService.isAvailable()) {
      alert('Bookmarks API not available. Please use this extension in Chrome.');
      return;
    }

    setIsSyncing(true);

    try {
      const fetchedBookmarks = await BookmarkService.fetchBookmarks();
      setBookmarks(fetchedBookmarks);

      // Update last sync time
      updateWidgetConfig(widget.id, {
        lastSyncTime: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to sync bookmarks:', error);
      alert(`Failed to sync bookmarks: ${error}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleOpenFolderSelector = () => {
    setShowFolderSelector(true);
  };

  const handleFolderSelectionChange = (folderIds: string[]) => {
    updateWidgetConfig(widget.id, {
      foldersToShow: folderIds,
    });
    setShowFolderSelector(false);
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete "${widget.name}"?`)) {
      removeWidget(widget.id);
    }
  };

  const handleSaveName = () => {
    if (editedName.trim() && editedName !== widget.name) {
      updateWidget(widget.id, { name: editedName.trim() });
    }
    setIsEditingName(false);
  };

  const handleCancelEdit = () => {
    setEditedName(widget.name);
    setIsEditingName(false);
  };

  const toggleLayout = () => {
    const newStyle = config.displayStyle === 'list' ? 'grid' : 'list';

    // Reset to root when switching to grid
    if (newStyle === 'grid') {
      setCurrentFolderId(null);
      setBreadcrumbs([]);
      updateWidgetConfig(widget.id, {
        displayStyle: newStyle,
        currentFolderId: null,
        breadcrumbs: [],
      });
    } else {
      updateWidgetConfig(widget.id, { displayStyle: newStyle });
    }
  };

  const iconSize = config.iconSize ?? ICON_SIZE_CONSTRAINTS.default;

  const increaseIconSize = () => {
    const newSize = Math.min(iconSize + ICON_SIZE_CONSTRAINTS.step, ICON_SIZE_CONSTRAINTS.max);
    updateWidgetConfig(widget.id, { iconSize: newSize });
  };

  const decreaseIconSize = () => {
    const newSize = Math.max(iconSize - ICON_SIZE_CONSTRAINTS.step, ICON_SIZE_CONSTRAINTS.min);
    updateWidgetConfig(widget.id, { iconSize: newSize });
  };

  const toggleFolder = (folderId: string) => {
    const expandedSet = new Set(config.expandedFolders);
    if (expandedSet.has(folderId)) {
      expandedSet.delete(folderId);
    } else {
      expandedSet.add(folderId);
    }

    // Save expanded folders to config
    updateWidgetConfig(widget.id, {
      expandedFolders: Array.from(expandedSet),
    });
  };

  const navigateToFolder = (folder: BookmarkNode) => {
    const newBreadcrumbs = [...breadcrumbs, { id: folder.id, title: folder.title }];
    setCurrentFolderId(folder.id);
    setBreadcrumbs(newBreadcrumbs);

    // Persist navigation state
    updateWidgetConfig(widget.id, {
      currentFolderId: folder.id,
      breadcrumbs: newBreadcrumbs,
    });
  };

  const navigateToBreadcrumb = (index: number) => {
    if (index === -1) {
      // Navigate to root
      setCurrentFolderId(null);
      setBreadcrumbs([]);
      updateWidgetConfig(widget.id, {
        currentFolderId: null,
        breadcrumbs: [],
      });
    } else {
      // Navigate to breadcrumb at index
      const newBreadcrumbs = breadcrumbs.slice(0, index + 1);
      setCurrentFolderId(breadcrumbs[index].id);
      setBreadcrumbs(newBreadcrumbs);
      updateWidgetConfig(widget.id, {
        currentFolderId: breadcrumbs[index].id,
        breadcrumbs: newBreadcrumbs,
      });
    }
  };

  const getCurrentFolderContents = (): BookmarkNode[] => {
    if (!currentFolderId) {
      return displayedBookmarks;
    }

    // Find the current folder in the tree
    const findFolder = (nodes: BookmarkNode[]): BookmarkNode | null => {
      for (const node of nodes) {
        if (node.id === currentFolderId) {
          return node;
        }
        if (node.children) {
          const found = findFolder(node.children);
          if (found) return found;
        }
      }
      return null;
    };

    const folder = findFolder(displayedBookmarks);
    return folder?.children || [];
  };

  const handleBookmarkClick = (e: React.MouseEvent, url: string) => {
    // Check if cmd (Mac) or ctrl (Windows/Linux) key is pressed
    if (e.metaKey || e.ctrlKey) {
      window.open(url, '_blank');
    } else {
      window.location.href = url;
    }
  };

  const renderBookmarkTree = (nodes: BookmarkNode[], level: number = 0) => {
    const expandedSet = new Set(config.expandedFolders);

    return nodes.map((node) => {
      if (node.type === 'folder') {
        const isExpanded = expandedSet.has(node.id);
        const hasChildren = node.children && node.children.length > 0;

        return (
          <div key={node.id} style={{ marginLeft: level * 16 }}>
            <button
              onClick={() => toggleFolder(node.id)}
              className="flex items-center gap-2 w-full p-2 rounded-lg hover:bg-opacity-50 transition-all text-left"
              style={{ backgroundColor: 'transparent' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--border)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {isExpanded ? (
                <ChevronDown size={16} style={{ color: 'var(--text-secondary)' }} />
              ) : (
                <ChevronRight size={16} style={{ color: 'var(--text-secondary)' }} />
              )}
              <Folder size={16} style={{ color: 'var(--text-secondary)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                {node.title}
              </span>
            </button>

            {isExpanded && hasChildren && (
              <div className="mt-1">
                {renderBookmarkTree(node.children!, level + 1)}
              </div>
            )}
          </div>
        );
      } else {
        // Bookmark item
        return (
          <button
            key={node.id}
            onClick={(e) => node.url && handleBookmarkClick(e, node.url)}
            className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-opacity-50 transition-all text-left group"
            style={{ marginLeft: level * 16, backgroundColor: 'transparent' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--border)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            {node.url && <Favicon url={node.url} size={16} fallback={node.title} />}
            <span
              className="text-sm flex-1 truncate"
              style={{ color: 'var(--text)' }}
            >
              {node.title}
            </span>
            <ExternalLink
              size={14}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: 'var(--text-secondary)' }}
            />
          </button>
        );
      }
    });
  };

  return (
    <div className="widget h-full flex flex-col">
      <div className="widget-header">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-base">{widget.emoji}</span>
          {isEditingName ? (
            <input
              type="text"
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
              onBlur={handleSaveName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSaveName();
                } else if (e.key === 'Escape') {
                  handleCancelEdit();
                }
              }}
              autoFocus
              className="input text-sm py-0 px-2 h-6"
              style={{ minWidth: '100px', maxWidth: '200px' }}
            />
          ) : (
            <button
              onClick={() => setIsEditingName(true)}
              onMouseDown={(e) => e.stopPropagation()}
              className="font-semibold text-sm hover:opacity-70 transition-opacity text-left truncate"
              style={{ color: 'var(--text)' }}
              title="Click to edit name"
            >
              {widget.name}
            </button>
          )}
        </div>
        <div className="flex items-center gap-1" onMouseDown={(e) => e.stopPropagation()}>
          <button
            onClick={handleSync}
            disabled={isSyncing}
            className="btn-secondary flex items-center gap-1 text-xs px-2 py-1"
          >
            <RefreshCw
              size={12}
              className={isSyncing ? 'animate-spin' : ''}
            />
            {isSyncing ? 'Syncing...' : 'Sync'}
          </button>
          <button
            onClick={handleOpenFolderSelector}
            disabled={bookmarks.length === 0}
            className="btn-secondary p-1"
            title="Configure folders"
          >
            <Settings size={12} />
          </button>
          <button
            onClick={toggleLayout}
            className="btn-secondary p-1"
            title={`Switch to ${config.displayStyle === 'list' ? 'grid' : 'list'} view`}
          >
            {config.displayStyle === 'list' ? <Grid size={12} /> : <List size={12} />}
          </button>
          {config.displayStyle === 'grid' && (
            <>
              <button
                onClick={decreaseIconSize}
                className="btn-secondary p-1"
                title="Decrease icon size"
                disabled={iconSize <= ICON_SIZE_CONSTRAINTS.min}
              >
                <ZoomOut size={12} />
              </button>
              <button
                onClick={increaseIconSize}
                className="btn-secondary p-1"
                title="Increase icon size"
                disabled={iconSize >= ICON_SIZE_CONSTRAINTS.max}
              >
                <ZoomIn size={12} />
              </button>
            </>
          )}
          <button
            onClick={handleDelete}
            className="btn-secondary p-1"
            title="Delete widget"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <div className="widget-content flex-1 custom-scrollbar" style={{ overflowX: 'hidden', overflowY: 'auto' }}>
        {bookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <div
              className="text-4xl opacity-50"
              style={{ color: 'var(--text-secondary)' }}
            >
              📚
            </div>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm text-center">
              No bookmarks synced yet.
              <br />
              Click "Sync" to import from Chrome.
            </p>
          </div>
        ) : (
          <>
            {displayedBookmarks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3">
                <div
                  className="text-4xl opacity-50"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  📂
                </div>
                <p style={{ color: 'var(--text-secondary)' }} className="text-sm text-center">
                  No bookmarks in selected folders.
                  <br />
                  Click the settings icon to change folders.
                </p>
              </div>
            ) : config.displayStyle === 'list' ? (
              <div className="space-y-1">
                {renderBookmarkTree(displayedBookmarks)}
              </div>
            ) : (
              <GridView
                contents={getCurrentFolderContents()}
                breadcrumbs={breadcrumbs}
                iconSize={iconSize}
                onNavigateToFolder={navigateToFolder}
                onNavigateToBreadcrumb={navigateToBreadcrumb}
                onBookmarkClick={handleBookmarkClick}
              />
            )}
          </>
        )}
      </div>

      {showFolderSelector && createPortal(
        <FolderSelectorModal
          bookmarkTree={bookmarks}
          selectedFolders={config.foldersToShow}
          onSave={handleFolderSelectionChange}
          onClose={() => setShowFolderSelector(false)}
        />,
        document.body
      )}
    </div>
  );
}

// Grid View Component
function GridView({
  contents,
  breadcrumbs,
  iconSize,
  onNavigateToFolder,
  onNavigateToBreadcrumb,
  onBookmarkClick,
}: {
  contents: BookmarkNode[];
  breadcrumbs: { id: string; title: string }[];
  iconSize: number;
  onNavigateToFolder: (folder: BookmarkNode) => void;
  onNavigateToBreadcrumb: (index: number) => void;
  onBookmarkClick: (e: React.MouseEvent, url: string) => void;
}) {
  const folders = contents.filter(node => node.type === 'folder');
  const bookmarksOnly = contents.filter(node => node.type === 'bookmark');
  const minWidth = iconSize + 38; // icon size + padding

  return (
    <div className="flex flex-col h-full">
      {/* Breadcrumb Navigation */}
      {breadcrumbs.length > 0 && (
        <div className="flex items-center gap-1 mb-2 flex-wrap text-xs">
          <button
            onClick={() => onNavigateToBreadcrumb(-1)}
            className="p-0.5 rounded hover:bg-opacity-50 transition-all"
            style={{ color: 'var(--text-secondary)' }}
            title="Go to root"
          >
            <Home size={12} />
          </button>
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.id} className="flex items-center gap-0.5">
              <ChevronRight size={10} style={{ color: 'var(--text-secondary)' }} />
              <button
                onClick={() => onNavigateToBreadcrumb(index)}
                className="hover:underline truncate max-w-[100px]"
                style={{ color: 'var(--text)' }}
                title={crumb.title}
              >
                {crumb.title}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Grid Content */}
      <div className="flex-1 overflow-y-auto">
        {contents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <div
              className="text-4xl opacity-50"
              style={{ color: 'var(--text-secondary)' }}
            >
              📂
            </div>
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm text-center">
              This folder is empty.
            </p>
          </div>
        ) : (
          <>
            {/* Folders Section */}
            {folders.length > 0 && (
              <div className="mb-3">
                <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}px, 1fr))` }}>
                  {folders.map((folder) => (
                    <button
                      key={folder.id}
                      onClick={() => onNavigateToFolder(folder)}
                      className="group flex flex-col items-center gap-1 p-2 rounded-lg transition-all"
                      style={{ backgroundColor: 'transparent' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--border)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <Folder size={iconSize} style={{ color: 'var(--accent)' }} />
                      <span
                        className="text-xs font-medium text-center line-clamp-2 w-full"
                        style={{ color: 'var(--text)', fontSize: '10px' }}
                      >
                        {folder.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bookmarks Section */}
            {bookmarksOnly.length > 0 && (
              <div>
                <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}px, 1fr))` }}>
                  {bookmarksOnly.map((bookmark) => (
                    <button
                      key={bookmark.id}
                      onClick={(e) => bookmark.url && onBookmarkClick(e, bookmark.url)}
                      className="group flex flex-col items-center gap-1 p-2 rounded-lg transition-all"
                      style={{ backgroundColor: 'transparent' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--border)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      {bookmark.url && (
                        <Favicon url={bookmark.url} size={iconSize} fallback={bookmark.title} className="rounded-lg" />
                      )}
                      <span
                        className="text-xs font-medium text-center line-clamp-2 w-full"
                        style={{ color: 'var(--text)', fontSize: '10px' }}
                      >
                        {bookmark.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
