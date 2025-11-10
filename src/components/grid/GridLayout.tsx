import { useMemo, useState, useEffect } from 'react';
import { Responsive as ResponsiveGridLayout, WidthProvider, Layout, Layouts } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { useStore, selectVisibleWidgets } from '@/store';
import SearchWidget from '../widgets/SearchWidget';
import BookmarksWidget from '../widgets/BookmarksWidget';
import QuickAccessWidget from '../widgets/QuickAccessWidget';
import type { Widget } from '@/types';

const ReactGridLayout = WidthProvider(ResponsiveGridLayout);

export default function GridLayout() {
  const widgets = useStore(selectVisibleWidgets);
  const updateWidgetPosition = useStore((state) => state.updateWidgetPosition);
  const updateWidgetSize = useStore((state) => state.updateWidgetSize);
  const config = useStore((state) => state.config);
  const [showDebug, setShowDebug] = useState(() => {
    const saved = localStorage.getItem('debugPanelOpen');
    return saved === 'true';
  });
  const [showGridLines, setShowGridLines] = useState(() => {
    const saved = localStorage.getItem('gridLinesVisible');
    return saved === 'true';
  });
  const [viewportWidth, setViewportWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  // Track viewport width changes
  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Save debug panel state to localStorage
  useEffect(() => {
    localStorage.setItem('debugPanelOpen', showDebug.toString());
  }, [showDebug]);

  // Save grid lines state to localStorage
  useEffect(() => {
    localStorage.setItem('gridLinesVisible', showGridLines.toString());
  }, [showGridLines]);

  // Add critical grid styles
  const gridStyles = `
    .react-grid-item {
      position: absolute !important;
    }
    .react-grid-item.cssTransforms {
      position: absolute !important;
    }
    .react-grid-item > div {
      width: 100%;
      height: 100%;
    }
    .react-grid-item:has([style*="zIndex: 10"]) {
      z-index: 10 !important;
      overflow: visible !important;
    }
    .react-resizable-handle {
      position: absolute;
      width: 20px;
      height: 20px;
      bottom: 0;
      right: 0;
      cursor: se-resize;
      z-index: 100;
    }
    .react-resizable-handle::after {
      content: "";
      position: absolute;
      right: 3px;
      bottom: 3px;
      width: 5px;
      height: 5px;
      border-right: 2px solid var(--text-secondary);
      border-bottom: 2px solid var(--text-secondary);
    }
    .widget-header {
      position: relative;
    }
    .widget-header > div:first-child {
      transition: padding-right 150ms ease;
      padding-right: 0;
    }
    .widget-header:hover > div:first-child {
      padding-right: 120px;
    }
    .widget-header > div:last-child {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      opacity: 0;
      transition: opacity 150ms ease;
      pointer-events: none;
      background-color: var(--widget-bg);
      padding: 2px;
      border-radius: 4px;
    }
    .widget-header:hover > div:last-child {
      opacity: 1;
      pointer-events: auto;
    }
  `;

  // Responsive breakpoints
  const breakpoints = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 };
  const cols = { lg: 24, md: 20, sm: 12, xs: 8, xxs: 4 };

  // Determine current breakpoint
  const getCurrentBreakpoint = () => {
    if (viewportWidth >= breakpoints.lg) return 'lg';
    if (viewportWidth >= breakpoints.md) return 'md';
    if (viewportWidth >= breakpoints.sm) return 'sm';
    if (viewportWidth >= breakpoints.xs) return 'xs';
    return 'xxs';
  };

  const currentBreakpoint = getCurrentBreakpoint();
  const currentCols = cols[currentBreakpoint as keyof typeof cols];

  // Calculate cell dimensions
  const gap = config.user.gap;
  const rowHeight = config.user.rowHeight;
  const cellWidth = (viewportWidth - (currentCols - 1) * gap) / currentCols;

  // Convert widgets to grid layout format for each breakpoint
  const layouts: Layouts = useMemo(() => {
    const baseLayout = widgets.map((widget) => ({
      i: widget.id,
      x: widget.position.x,
      y: widget.position.y,
      w: widget.size.w,
      h: widget.size.h,
      minW: 1,
      minH: 1,
    }));

    // For smaller breakpoints, adjust widths and positions
    return {
      lg: baseLayout,
      md: baseLayout.map(item => ({
        ...item,
        w: Math.min(item.w, 20),
        x: Math.min(item.x, 20 - item.w),
        minW: 1,
      })),
      sm: baseLayout.map(item => ({
        ...item,
        w: Math.min(item.w, 12),
        x: 0, // Stack vertically on small screens
        minW: 1,
      })),
      xs: baseLayout.map(item => ({
        ...item,
        w: 8, // Full width on extra small
        x: 0,
        minW: 1,
      })),
      xxs: baseLayout.map(item => ({
        ...item,
        w: 4, // Full width on tiny screens
        x: 0,
        minW: 1,
      })),
    };
  }, [widgets]);

  const handleLayoutChange = (_: Layout[], allLayouts: Layouts) => {
    // Only save changes from the lg (desktop) layout
    const newLayout = allLayouts.lg;
    if (!newLayout) return;

    newLayout.forEach((item) => {
      const widget = widgets.find((w) => w.id === item.i);
      if (widget) {
        // Update position if changed
        if (widget.position.x !== item.x || widget.position.y !== item.y) {
          updateWidgetPosition(item.i, { x: item.x, y: item.y });
        }
        // Update size if changed
        if (widget.size.w !== item.w || widget.size.h !== item.h) {
          updateWidgetSize(item.i, { w: item.w, h: item.h });
        }
      }
    });
  };

  const renderWidget = (widget: Widget) => {
    switch (widget.type) {
      case 'search':
        return <SearchWidget key={widget.id} widget={widget} />;
      case 'bookmarks':
        return <BookmarksWidget key={widget.id} widget={widget} />;
      case 'quickAccess':
        return <QuickAccessWidget key={widget.id} widget={widget} />;
      default:
        return null;
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: gridStyles }} />

      {/* Debug Panel */}
      {showDebug && (
        <div
          style={{
            position: 'fixed',
            bottom: '80px',
            right: '20px',
            backgroundColor: 'var(--widget-bg)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '12px',
            fontSize: '11px',
            fontFamily: 'monospace',
            color: 'var(--text)',
            zIndex: 1000,
            maxWidth: '350px',
            maxHeight: '60vh',
            overflow: 'auto',
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.15)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <strong>Grid Debug Info</strong>
            <button
              onClick={() => setShowDebug(false)}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text)' }}
            >
              ✕
            </button>
          </div>

          <div style={{ marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid var(--border)' }}>
            <div><strong>Grid System:</strong></div>
            <div>Viewport: {viewportWidth}px</div>
            <div>Breakpoint: {currentBreakpoint}</div>
            <div>Columns: {currentCols}</div>
            <div>Gap: {gap}px</div>
            <div>Row Height: {rowHeight}px</div>
            <div>Cell Width: {cellWidth.toFixed(2)}px</div>
          </div>

          <div>
            <div style={{ marginBottom: '4px' }}>
              <strong>Widgets ({widgets.length}):</strong>
            </div>
            {widgets.map((widget) => {
              const widthPx = widget.size.w * cellWidth + (widget.size.w - 1) * gap;
              const heightPx = widget.size.h * rowHeight + (widget.size.h - 1) * gap;
              return (
                <div
                  key={widget.id}
                  style={{
                    marginBottom: '8px',
                    padding: '6px',
                    backgroundColor: 'var(--bg)',
                    borderRadius: '4px',
                  }}
                >
                  <div style={{ fontWeight: 'bold' }}>
                    {widget.emoji} {widget.name}
                  </div>
                  <div>Position: ({widget.position.x}, {widget.position.y})</div>
                  <div>Size: {widget.size.w}×{widget.size.h} cells</div>
                  <div>Pixels: {widthPx.toFixed(0)}×{heightPx.toFixed(0)}px</div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => setShowGridLines(!showGridLines)}
            style={{
              marginTop: '8px',
              padding: '4px 8px',
              backgroundColor: showGridLines ? 'var(--primary)' : 'var(--border)',
              color: showGridLines ? 'white' : 'var(--text)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '11px',
            }}
          >
            {showGridLines ? 'Hide' : 'Show'} Grid Lines
          </button>
        </div>
      )}

      {/* Toggle Debug Button */}
      {!showDebug && (
        <button
          onClick={() => setShowDebug(true)}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            backgroundColor: 'var(--widget-bg)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '8px 12px',
            cursor: 'pointer',
            fontSize: '11px',
            color: 'var(--text)',
            zIndex: 1000,
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.15)',
          }}
        >
          Show Debug
        </button>
      )}

      {/* Grid Guidelines */}
      {showGridLines && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: 'none',
            zIndex: 0,
            backgroundImage: `
              repeating-linear-gradient(
                0deg,
                transparent,
                transparent ${rowHeight}px,
                rgba(0, 150, 255, 0.15) ${rowHeight}px,
                rgba(0, 150, 255, 0.15) ${rowHeight + 1}px
              ),
              repeating-linear-gradient(
                90deg,
                transparent,
                transparent ${cellWidth}px,
                rgba(0, 150, 255, 0.15) ${cellWidth}px,
                rgba(0, 150, 255, 0.15) ${cellWidth + 1}px
              )
            `,
            backgroundSize: `${cellWidth + gap}px ${rowHeight + gap}px`,
          }}
        />
      )}

      <ReactGridLayout
        className="layout"
        layouts={layouts}
        breakpoints={breakpoints}
        cols={cols}
        rowHeight={config.user.rowHeight}
        margin={[config.user.gap, config.user.gap]}
        containerPadding={[0, 0]}
        isDraggable={true}
        isResizable={true}
        onLayoutChange={handleLayoutChange}
        draggableHandle=".widget-header"
        useCSSTransforms={true}
        compactType="vertical"
        preventCollision={false}
      >
        {widgets.map((widget) => (
          <div
            key={widget.id}
            style={{
              width: '100%',
              height: '100%',
              overflow: 'visible',
              zIndex: widget.type === 'search' ? 10 : 1,
            }}
          >
            {renderWidget(widget)}
          </div>
        ))}
      </ReactGridLayout>
    </>
  );
}
