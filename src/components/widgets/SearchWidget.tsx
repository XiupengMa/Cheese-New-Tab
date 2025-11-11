import { useState, useEffect, useRef } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { useStore, selectQuickAccessWidget } from '@/store';
import SearchService from '@/services/searchService';
import BookmarkService from '@/services/bookmarkService';
import type { Widget, SearchConfig, QuickAccessConfig } from '@/types';

interface Props {
  widget: Widget;
}

export default function SearchWidget({ widget }: Props) {
  const config = widget.config as SearchConfig;
  const removeWidget = useStore((state) => state.removeWidget);
  const updateWidget = useStore((state) => state.updateWidget);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(widget.name);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const resultRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const quickAccessWidget = useStore(selectQuickAccessWidget);
  const bookmarks = useStore((state) => state.bookmarks);
  const searchResults = useStore((state) => state.searchResults);
  const setSearchResults = useStore((state) => state.setSearchResults);

  // Build search index when bookmarks or quick access changes
  useEffect(() => {
    const flatBookmarks = BookmarkService.flattenBookmarks(bookmarks);
    const quickAccessLinks =
      (quickAccessWidget?.config as QuickAccessConfig)?.links || [];

    SearchService.buildIndex(flatBookmarks, quickAccessLinks);
  }, [bookmarks, quickAccessWidget]);

  // Perform search with reduced debounce (100ms)
  useEffect(() => {
    if (query.length < 2) {
      setSearchResults([]);
      setIsOpen(false);
      setSelectedIndex(-1);
      return;
    }

    const timeout = setTimeout(() => {
      const results = SearchService.search(query, config.maxResults);
      setSearchResults(results);
      setIsOpen(results.length > 0);
      setSelectedIndex(-1); // Reset selection on new search
    }, 100); // Reduced from config.debounceMs (300ms) to 100ms

    return () => clearTimeout(timeout);
  }, [query, config.maxResults, setSearchResults]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleResultClick = (url: string, e?: React.MouseEvent) => {
    // Check if cmd (Mac) or ctrl (Windows/Linux) key is pressed
    if (e && (e.metaKey || e.ctrlKey)) {
      window.open(url, '_blank');
    } else {
      window.location.href = url;
    }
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || searchResults.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % searchResults.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + searchResults.length) % searchResults.length);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < searchResults.length) {
          handleResultClick(searchResults[selectedIndex].url);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0 && resultRefs.current[selectedIndex]) {
      resultRefs.current[selectedIndex]?.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [selectedIndex]);

  const groupedResults = {
    bookmarks: searchResults.filter((r) => r.type === 'bookmark'),
    quickAccess: searchResults.filter((r) => r.type === 'quickAccess'),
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
            onClick={handleDelete}
            className="btn-secondary p-1"
            title="Delete widget"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <div className="flex-1 relative" style={{ overflow: 'visible', zIndex: 10 }}>
        <div className="relative p-3" style={{ zIndex: 10 }}>
          <div className="relative">
            <div
              className="absolute left-3 top-1/2 transform -translate-y-1/2"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Search size={16} />
            </div>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={config.placeholder}
              className="w-full py-2.5 pl-10 pr-4 rounded-xl border outline-none text-sm"
              style={{
                backgroundColor: 'var(--widget-bg)',
                borderColor: isOpen ? 'var(--accent)' : 'var(--border)',
                color: 'var(--text)',
                transition: 'border-color 100ms ease',
              }}
              onFocus={() => query.length >= 2 && setIsOpen(true)}
            />
          </div>

        {isOpen && searchResults.length > 0 && (
          <div
            ref={dropdownRef}
            className="absolute top-full left-0 right-0 mt-1.5 rounded-xl border custom-scrollbar"
            style={{
              backgroundColor: 'var(--widget-bg)',
              borderColor: 'var(--border)',
              maxHeight: '350px',
              overflowY: 'auto',
              zIndex: 9999,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            }}
          >
            {groupedResults.bookmarks.length > 0 && (
              <div className="p-2">
                <div
                  className="text-xs font-semibold mb-1.5 px-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  📚 BOOKMARKS
                </div>
                {groupedResults.bookmarks.map((result) => {
                  const globalIndex = searchResults.findIndex(r => r.id === result.id);
                  const isSelected = globalIndex === selectedIndex;

                  return (
                    <button
                      key={result.id}
                      ref={(el) => (resultRefs.current[globalIndex] = el)}
                      onClick={(e) => handleResultClick(result.url, e)}
                      className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-opacity-50 transition-all text-left"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent)' : 'transparent',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = 'var(--border)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }
                      }}
                    >
                      <div
                        className="w-4 h-4 rounded flex-shrink-0"
                        style={{ backgroundColor: isSelected ? '#fff' : 'var(--accent)' }}
                      />
                      <div className="flex-1 min-w-0">
                        <div
                          className="font-medium text-xs truncate"
                          style={{ color: isSelected ? '#fff' : 'var(--text)' }}
                        >
                          {result.title}
                        </div>
                        <div
                          className="text-xs truncate"
                          style={{ color: isSelected ? 'rgba(255, 255, 255, 0.8)' : 'var(--text-secondary)' }}
                        >
                          {result.url}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {groupedResults.quickAccess.length > 0 && (
              <div className="p-2">
                <div
                  className="text-xs font-semibold mb-1.5 px-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  ⭐ QUICK ACCESS
                </div>
                {groupedResults.quickAccess.map((result) => {
                  const globalIndex = searchResults.findIndex(r => r.id === result.id);
                  const isSelected = globalIndex === selectedIndex;

                  return (
                    <button
                      key={result.id}
                      ref={(el) => (resultRefs.current[globalIndex] = el)}
                      onClick={(e) => handleResultClick(result.url, e)}
                      className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-opacity-50 transition-all text-left"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent)' : 'transparent',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = 'var(--border)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }
                      }}
                    >
                      <div
                        className="w-4 h-4 rounded flex-shrink-0"
                        style={{ backgroundColor: isSelected ? '#fff' : 'var(--accent)' }}
                      />
                      <div className="flex-1 min-w-0">
                        <div
                          className="font-medium text-xs truncate"
                          style={{ color: isSelected ? '#fff' : 'var(--text)' }}
                        >
                          {result.title}
                        </div>
                        <div
                          className="text-xs truncate"
                          style={{ color: isSelected ? 'rgba(255, 255, 255, 0.8)' : 'var(--text-secondary)' }}
                        >
                          {result.url}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
