import { useMemo } from 'react';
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

  // Add critical grid styles
  const gridStyles = `
    .react-grid-item {
      position: absolute !important;
      min-width: 250px;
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
    @media (max-width: 768px) {
      .react-grid-item {
        min-width: 200px;
      }
    }
  `;

  // Responsive breakpoints
  const breakpoints = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 };
  const cols = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 };

  // Convert widgets to grid layout format for each breakpoint
  const layouts: Layouts = useMemo(() => {
    const baseLayout = widgets.map((widget) => ({
      i: widget.id,
      x: widget.position.x,
      y: widget.position.y,
      w: widget.size.w,
      h: widget.size.h,
      minW: widget.type === 'search' ? 4 : 3,
      minH: 1,
    }));

    // For smaller breakpoints, adjust widths and positions
    return {
      lg: baseLayout,
      md: baseLayout.map(item => ({
        ...item,
        w: Math.min(item.w, 10),
        x: Math.min(item.x, 10 - item.w),
      })),
      sm: baseLayout.map(item => ({
        ...item,
        w: Math.min(item.w, 6),
        x: 0, // Stack vertically on small screens
        minW: Math.min(item.minW || 3, 6),
      })),
      xs: baseLayout.map(item => ({
        ...item,
        w: 4, // Full width on extra small
        x: 0,
        minW: 4,
      })),
      xxs: baseLayout.map(item => ({
        ...item,
        w: 2, // Full width on tiny screens
        x: 0,
        minW: 2,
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
              overflow: widget.type === 'search' ? 'visible' : 'hidden',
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
