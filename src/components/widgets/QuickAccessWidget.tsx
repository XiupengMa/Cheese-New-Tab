import { useState } from "react";
import { Plus, List, Grid, Edit2, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import { useStore } from "@/store";
import Favicon from "@/components/common/Favicon";
import { ICON_SIZE_CONSTRAINTS } from "@/utils/constants";
import type { Widget, QuickAccessConfig, QuickAccessLink } from "@/types";

interface Props {
  widget: Widget;
}

export default function QuickAccessWidget({ widget }: Props) {
  const config = widget.config as QuickAccessConfig;
  const updateWidget = useStore((state) => state.updateWidget);
  const updateWidgetConfig = useStore((state) => state.updateWidgetConfig);
  const removeWidget = useStore((state) => state.removeWidget);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingLink, setEditingLink] = useState<QuickAccessLink | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(widget.name);

  const { links, displayStyle, showUrls, iconSize = ICON_SIZE_CONSTRAINTS.default } = config;

  const toggleLayout = () => {
    const newStyle = displayStyle === "list" ? "icon" : "list";
    updateWidgetConfig(widget.id, { displayStyle: newStyle });
  };

  const increaseIconSize = () => {
    const newSize = Math.min(iconSize + ICON_SIZE_CONSTRAINTS.step, ICON_SIZE_CONSTRAINTS.max);
    updateWidgetConfig(widget.id, { iconSize: newSize });
  };

  const decreaseIconSize = () => {
    const newSize = Math.max(iconSize - ICON_SIZE_CONSTRAINTS.step, ICON_SIZE_CONSTRAINTS.min);
    updateWidgetConfig(widget.id, { iconSize: newSize });
  };

  const handleLinkClick = (e: React.MouseEvent, url: string) => {
    // Check if cmd (Mac) or ctrl (Windows/Linux) key is pressed
    if (e.metaKey || e.ctrlKey) {
      window.open(url, '_blank');
    } else {
      window.location.href = url;
    }
  };

  const handleAddLink = (
    link: Omit<QuickAccessLink, "id" | "createdAt" | "updatedAt" | "order">,
  ) => {
    const newLink: QuickAccessLink = {
      ...link,
      id: crypto.randomUUID(),
      order: links.length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    updateWidgetConfig(widget.id, {
      links: [...links, newLink],
    });

    setShowAddModal(false);
  };

  const handleEditLink = (updated: QuickAccessLink) => {
    updateWidgetConfig(widget.id, {
      links: links.map((link) =>
        link.id === updated.id
          ? { ...updated, updatedAt: new Date().toISOString() }
          : link,
      ),
    });

    setEditingLink(null);
  };

  const handleDeleteLink = (id: string) => {
    if (confirm("Are you sure you want to delete this link?")) {
      updateWidgetConfig(widget.id, {
        links: links.filter((link) => link.id !== id),
      });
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
            onClick={() => setShowAddModal(true)}
            className="btn-secondary p-1"
            title="Add link"
          >
            <Plus size={12} />
          </button>
          <button
            onClick={toggleLayout}
            className="btn-secondary p-1"
            title={`Switch to ${displayStyle === "list" ? "icon" : "list"} view`}
          >
            {displayStyle === "list" ? <Grid size={12} /> : <List size={12} />}
          </button>
          {displayStyle === "icon" && (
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
        {links.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <div
              className="text-4xl opacity-50"
              style={{ color: "var(--text-secondary)" }}
            >
              ⭐
            </div>
            <p
              style={{ color: "var(--text-secondary)" }}
              className="text-sm text-center"
            >
              No quick access links yet.
              <br />
              Click "Add Link" to get started.
            </p>
          </div>
        ) : displayStyle === "list" ? (
          <ListView
            links={links}
            showUrls={showUrls}
            onLinkClick={handleLinkClick}
            onEdit={setEditingLink}
            onDelete={handleDeleteLink}
          />
        ) : (
          <IconView
            links={links}
            iconSize={iconSize}
            onLinkClick={handleLinkClick}
            onEdit={setEditingLink}
            onDelete={handleDeleteLink}
          />
        )}
      </div>

      {(showAddModal || editingLink) && (
        <LinkModal
          link={editingLink}
          onSave={editingLink ? handleEditLink : handleAddLink}
          onClose={() => {
            setShowAddModal(false);
            setEditingLink(null);
          }}
        />
      )}
    </div>
  );
}

// List View Component
function ListView({
  links,
  showUrls,
  onLinkClick,
  onEdit,
  onDelete,
}: {
  links: QuickAccessLink[];
  showUrls: boolean;
  onLinkClick: (e: React.MouseEvent, url: string) => void;
  onEdit: (link: QuickAccessLink) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="space-y-0.5">
      {links.map((link) => (
        <div
          key={link.id}
          className="group flex items-center gap-2 p-2 rounded-lg transition-all"
          style={{ backgroundColor: "transparent" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--border)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
        >
          <Favicon url={link.url} size={20} fallback={link.title} />
          <button
            onClick={(e) => onLinkClick(e, link.url)}
            className="flex-1 text-left min-w-0"
          >
            <div
              className="font-medium text-xs truncate"
              style={{ color: "var(--text)" }}
            >
              {link.title}
            </div>
            {showUrls && (
              <div
                className="text-xs truncate"
                style={{ color: "var(--text-secondary)", fontSize: '10px' }}
              >
                {link.url}
              </div>
            )}
          </button>
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(link)}
              className="p-1 rounded hover:bg-opacity-50"
              style={{ color: "var(--text-secondary)" }}
            >
              <Edit2 size={12} />
            </button>
            <button
              onClick={() => onDelete(link.id)}
              className="p-1 rounded hover:bg-opacity-50"
              style={{ color: "var(--text-secondary)" }}
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// Icon View Component
function IconView({
  links,
  iconSize,
  onLinkClick,
  onEdit,
  onDelete,
}: {
  links: QuickAccessLink[];
  iconSize: number;
  onLinkClick: (e: React.MouseEvent, url: string) => void;
  onEdit: (link: QuickAccessLink) => void;
  onDelete: (id: string) => void;
}) {
  const minWidth = iconSize + 38; // icon size + padding
  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}px, 1fr))` }}>
      {links.map((link) => (
        <div
          key={link.id}
          className="group relative flex flex-col items-center gap-1 p-2 rounded-lg transition-all"
          style={{ backgroundColor: "transparent" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--border)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
        >
          <button
            onClick={(e) => onLinkClick(e, link.url)}
            className="flex flex-col items-center gap-1 w-full"
          >
            <Favicon url={link.url} size={iconSize} fallback={link.title} className="rounded-lg" />
            <span
              className="text-xs font-medium text-center line-clamp-2 w-full"
              style={{ color: "var(--text)", fontSize: '10px' }}
            >
              {link.title}
            </span>
          </button>
          <div className="absolute top-1 right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(link)}
              className="p-0.5 rounded"
              style={{
                backgroundColor: "var(--widget-bg)",
                color: "var(--text-secondary)",
              }}
            >
              <Edit2 size={10} />
            </button>
            <button
              onClick={() => onDelete(link.id)}
              className="p-0.5 rounded"
              style={{
                backgroundColor: "var(--widget-bg)",
                color: "var(--text-secondary)",
              }}
            >
              <Trash2 size={10} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// Link Modal Component
function LinkModal({
  link,
  onSave,
  onClose,
}: {
  link: QuickAccessLink | null;
  onSave: (link: any) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(link?.title || "");
  const [url, setUrl] = useState(link?.url || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!url.trim()) {
      alert("URL is required");
      return;
    }

    // Validate URL
    try {
      new URL(url);
    } catch {
      alert("Invalid URL");
      return;
    }

    onSave({
      ...link,
      title: title.trim() || new URL(url).hostname,
      url: url.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "var(--modal-overlay)" }}
      onClick={onClose}
    >
      <div
        className="rounded-xl border p-6 w-full max-w-md"
        style={{
          backgroundColor: "var(--modal-bg)",
          borderColor: "var(--modal-border)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.4)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          className="text-xl font-semibold mb-4"
          style={{ color: "var(--modal-text)" }}
        >
          {link ? "Edit Link" : "Add Link"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block text-sm mb-2"
              style={{ color: "var(--modal-text)" }}
            >
              URL *
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="input"
              required
              autoFocus
            />
          </div>

          <div>
            <label
              className="block text-sm mb-2"
              style={{ color: "var(--modal-text)" }}
            >
              Title (optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My Link"
              className="input"
            />
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary flex-1">
              {link ? "Save" : "Add"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
