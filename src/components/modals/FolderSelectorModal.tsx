import { useState } from 'react';
import { ChevronRight, ChevronDown, Folder } from 'lucide-react';
import type { BookmarkNode } from '@/types';

interface Props {
  bookmarkTree: BookmarkNode[];
  selectedFolders: string[];
  onSave: (folderIds: string[]) => void;
  onClose: () => void;
}

export default function FolderSelectorModal({
  bookmarkTree,
  selectedFolders,
  onSave,
  onClose,
}: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set(selectedFolders));

  // Find root "Bookmarks" folder ID and expand it by default
  const rootBookmarkId = bookmarkTree.find(node => node.title === 'Bookmarks')?.id;
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(rootBookmarkId ? [rootBookmarkId] : [])
  );

  // Helper function to get all descendant folder IDs
  const getAllDescendantFolderIds = (node: BookmarkNode): string[] => {
    const ids: string[] = [];
    if (node.children) {
      for (const child of node.children) {
        if (child.type === 'folder') {
          ids.push(child.id);
          ids.push(...getAllDescendantFolderIds(child));
        }
      }
    }
    return ids;
  };

  // Find folder by ID in the tree
  const findFolderById = (nodes: BookmarkNode[], folderId: string): BookmarkNode | null => {
    for (const node of nodes) {
      if (node.id === folderId && node.type === 'folder') {
        return node;
      }
      if (node.children) {
        const found = findFolderById(node.children, folderId);
        if (found) return found;
      }
    }
    return null;
  };

  // Helper function to get all ancestor folder IDs
  const getAllAncestorFolderIds = (nodes: BookmarkNode[], folderId: string, ancestors: string[] = []): string[] => {
    for (const node of nodes) {
      if (node.type === 'folder') {
        if (node.id === folderId) {
          return ancestors;
        }
        if (node.children) {
          const found = getAllAncestorFolderIds(node.children, folderId, [...ancestors, node.id]);
          if (found.length > ancestors.length || found.length > 0) {
            return found;
          }
        }
      }
    }
    return [];
  };

  // Helper function to get direct child folder IDs
  const getDirectChildFolderIds = (node: BookmarkNode): string[] => {
    if (!node.children) return [];
    return node.children
      .filter(child => child.type === 'folder')
      .map(child => child.id);
  };

  // Check if all children of a folder are selected, and select parent if so
  const autoSelectParentIfAllChildrenSelected = (selectedSet: Set<string>, folderId: string) => {
    const ancestorIds = getAllAncestorFolderIds(bookmarkTree, folderId);

    // Check each ancestor from closest to farthest
    for (let i = ancestorIds.length - 1; i >= 0; i--) {
      const parentId = ancestorIds[i];
      const parentFolder = findFolderById(bookmarkTree, parentId);

      if (!parentFolder) continue;

      const childFolderIds = getDirectChildFolderIds(parentFolder);

      // Check if all children are selected
      const allChildrenSelected = childFolderIds.every(childId => selectedSet.has(childId));

      if (allChildrenSelected && childFolderIds.length > 0) {
        selectedSet.add(parentId);
      } else {
        break;
      }
    }
  };

  const toggleFolder = (folderId: string) => {
    const newSelected = new Set(selected);
    const folder = findFolderById(bookmarkTree, folderId);

    if (!folder) return;

    if (newSelected.has(folderId)) {
      // Unselect folder, all its descendants, and all its ancestors
      newSelected.delete(folderId);
      const descendantIds = getAllDescendantFolderIds(folder);
      descendantIds.forEach(id => newSelected.delete(id));

      const ancestorIds = getAllAncestorFolderIds(bookmarkTree, folderId);
      ancestorIds.forEach(id => newSelected.delete(id));
    } else {
      // Select folder and all its descendants
      newSelected.add(folderId);
      const descendantIds = getAllDescendantFolderIds(folder);
      descendantIds.forEach(id => newSelected.add(id));

      // Auto-select parent if all siblings are now selected
      autoSelectParentIfAllChildrenSelected(newSelected, folderId);
    }
    setSelected(newSelected);
  };

  const toggleExpanded = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const handleSave = () => {
    onSave(Array.from(selected));
  };

  const renderFolderTree = (nodes: BookmarkNode[], level: number = 0): JSX.Element[] => {
    const elements: JSX.Element[] = [];

    for (const node of nodes) {
      if (node.type === 'folder') {
        const isExpanded = expandedFolders.has(node.id);
        const hasChildren = node.children && node.children.some(c => c.type === 'folder');

        elements.push(
          <div key={node.id} style={{ marginLeft: level * 16 }}>
            <div className="flex items-center gap-2 p-2 rounded-lg transition-all"
              style={{ backgroundColor: 'transparent' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--border)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {/* Expand/collapse button */}
              {hasChildren ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpanded(node.id);
                  }}
                  className="p-0 flex-shrink-0"
                  style={{ width: 16, height: 16 }}
                >
                  {isExpanded ? (
                    <ChevronDown size={16} style={{ color: 'var(--modal-text-secondary)' }} />
                  ) : (
                    <ChevronRight size={16} style={{ color: 'var(--modal-text-secondary)' }} />
                  )}
                </button>
              ) : (
                <div style={{ width: 16, flexShrink: 0 }} />
              )}

              {/* Checkbox and folder name - clickable for selection */}
              <div
                className="flex items-center gap-2 flex-1 cursor-pointer"
                onClick={() => toggleFolder(node.id)}
              >
                <input
                  type="checkbox"
                  checked={selected.has(node.id)}
                  onChange={() => toggleFolder(node.id)}
                  className="w-4 h-4 flex-shrink-0"
                  style={{ accentColor: 'var(--accent)' }}
                  onClick={(e) => e.stopPropagation()}
                />
                <Folder size={16} style={{ color: 'var(--modal-text-secondary)' }} className="flex-shrink-0" />
                <span
                  className="flex-1 text-sm"
                  style={{ color: 'var(--modal-text)' }}
                >
                  {node.title}
                </span>
              </div>
            </div>

            {isExpanded && hasChildren && node.children && (
              <div className="mt-1">
                {renderFolderTree(node.children, level + 1)}
              </div>
            )}
          </div>
        );
      }
    }

    return elements;
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: 'var(--modal-overlay)' }}
      onClick={onClose}
    >
      <div
        className="rounded-xl border p-6 w-full max-w-md"
        style={{
          backgroundColor: 'var(--modal-bg)',
          borderColor: 'var(--modal-border)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          className="text-xl font-semibold mb-4"
          style={{ color: 'var(--modal-text)' }}
        >
          Select Bookmark Folders
        </h2>

        <div className="flex-1 overflow-y-auto custom-scrollbar mb-4 space-y-1">
          {bookmarkTree.length > 0 ? (
            renderFolderTree(bookmarkTree)
          ) : (
            <p
              className="text-sm text-center py-4"
              style={{ color: 'var(--modal-text-secondary)' }}
            >
              No folders found. Sync bookmarks first.
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button onClick={handleSave} className="btn-primary flex-1">
            {selected.size === 0 ? 'Save' : `Save (${selected.size})`}
          </button>
          <button onClick={onClose} className="btn-secondary flex-1">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
