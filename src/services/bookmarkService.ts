import type { BookmarkNode } from '@/types';

/**
 * Service for interacting with Chrome Bookmarks API
 */
class BookmarkService {
  /**
   * Check if bookmarks API is available
   */
  static isAvailable(): boolean {
    return typeof chrome !== 'undefined' && !!chrome?.bookmarks;
  }

  /**
   * Fetch all bookmarks as tree
   */
  static async fetchBookmarks(): Promise<BookmarkNode[]> {
    if (!this.isAvailable()) {
      console.warn('Bookmarks API not available');
      return [];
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
    return nodes.map((node) => {
      // Set root bookmark folder name to "Bookmarks" instead of "Untitled"
      let title = node.title || 'Untitled';
      if (!node.url && !node.parentId && node.id === '0') {
        title = 'Bookmarks';
      }

      return {
        id: node.id,
        title,
        url: node.url,
        dateAdded: node.dateAdded,
        parentId: node.parentId,
        type: node.url ? 'bookmark' : 'folder',
        children: node.children
          ? this.transformBookmarkTree(node.children)
          : undefined,
      };
    });
  }

  /**
   * Get specific bookmark folder
   */
  static async getFolder(folderId: string): Promise<BookmarkNode> {
    if (!this.isAvailable()) {
      throw new Error('Bookmarks API not available');
    }

    const [folder] = await chrome.bookmarks.getSubTree(folderId);
    return this.transformBookmarkTree([folder])[0];
  }

  /**
   * Search bookmarks
   */
  static async searchBookmarks(query: string): Promise<BookmarkNode[]> {
    if (!this.isAvailable()) {
      return [];
    }

    const results = await chrome.bookmarks.search(query);
    return this.transformBookmarkTree(results);
  }

  /**
   * Get bookmark by ID
   */
  static async getBookmark(id: string): Promise<BookmarkNode> {
    if (!this.isAvailable()) {
      throw new Error('Bookmarks API not available');
    }

    const [bookmark] = await chrome.bookmarks.get(id);
    return this.transformBookmarkTree([bookmark])[0];
  }

  /**
   * Flatten bookmark tree for search
   */
  static flattenBookmarks(nodes: BookmarkNode[]): BookmarkNode[] {
    const flat: BookmarkNode[] = [];

    function traverse(nodes: BookmarkNode[]) {
      for (const node of nodes) {
        if (node.type === 'bookmark') {
          flat.push(node);
        }
        if (node.children) {
          traverse(node.children);
        }
      }
    }

    traverse(nodes);
    return flat;
  }

  /**
   * Get all folders from bookmark tree (not individual bookmarks)
   */
  static getAllFolders(nodes: BookmarkNode[]): BookmarkNode[] {
    const folders: BookmarkNode[] = [];

    function traverse(nodes: BookmarkNode[]) {
      for (const node of nodes) {
        if (node.type === 'folder' && node.title !== 'Bookmarks') {
          folders.push(node);
        }
        if (node.children) {
          traverse(node.children);
        }
      }
    }

    traverse(nodes);
    return folders;
  }

  /**
   * Filter bookmarks to only include specified folders
   */
  static filterByFolders(nodes: BookmarkNode[], folderIds: string[]): BookmarkNode[] {
    if (folderIds.length === 0) {
      return nodes; // No filter, return all
    }

    const result: BookmarkNode[] = [];
    const folderIdSet = new Set(folderIds);

    function findFolder(nodes: BookmarkNode[], targetId: string): BookmarkNode | null {
      for (const node of nodes) {
        if (node.id === targetId && node.type === 'folder') {
          return node;
        }
        if (node.children) {
          const found = findFolder(node.children, targetId);
          if (found) return found;
        }
      }
      return null;
    }

    // Helper to check if any ancestor of a folder is in the selected list
    function hasSelectedAncestor(nodes: BookmarkNode[], targetId: string, ancestors: string[] = []): boolean {
      for (const node of nodes) {
        if (node.type === 'folder') {
          if (node.id === targetId) {
            // Check if any ancestor is in the selected set
            return ancestors.some(ancestorId => folderIdSet.has(ancestorId));
          }
          if (node.children) {
            const found = hasSelectedAncestor(node.children, targetId, [...ancestors, node.id]);
            if (node.id === targetId || found !== false) {
              return found;
            }
          }
        }
      }
      return false;
    }

    // Find and include each selected folder, but skip if parent is also selected
    for (const folderId of folderIds) {
      // Skip this folder if any of its ancestors are also selected
      if (hasSelectedAncestor(nodes, folderId)) {
        continue;
      }

      const folder = findFolder(nodes, folderId);
      if (folder) {
        result.push(folder);
      }
    }

    return result;
  }
}

export default BookmarkService;
