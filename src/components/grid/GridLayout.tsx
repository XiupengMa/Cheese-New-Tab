import { useMemo } from 'react';
import RGL, { WidthProvider, Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { useStore, selectVisibleWidgets } from '@/store';
import SearchWidget from '../widgets/SearchWidget';
import BookmarksWidget from '../widgets/BookmarksWidget';
import QuickAccessWidget from '../widgets/QuickAccessWidget';
import type { Widget } from '@/types';

const ReactGridLayout = WidthProvider(RGL);

export default function GridLayout() {
  const widgets = useStore(selectVisibleWidgets);
  const updateWidgetPosition = useStore((state) => state.updateWidgetPosition);
  const updateWidgetSize = useStore((state) => state.updateWidgetSize);
  const config = useStore((state) => state.config);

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
  `;

  // Convert widgets to grid layout format
  const layout: Layout[] = useMemo(() => {
    return widgets.map((widget) => ({
      i: widget.id,
      x: widget.position.x,
      y: widget.position.y,
      w: widget.size.w,
      h: widget.size.h,
      minW: 2,
      minH: 1,
    }));
  }, [widgets]);

  const handleLayoutChange = (newLayout: Layout[]) => {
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
        layout={layout}
        cols={config.user.gridColumns}
        rowHeight={config.user.rowHeight}
        margin={[config.user.gap, config.user.gap]}
        containerPadding={[0, 0]}
        isDraggable={true}
        isResizable={true}
        onLayoutChange={handleLayoutChange}
        draggableHandle=".widget-header"
        useCSSTransforms={true}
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
