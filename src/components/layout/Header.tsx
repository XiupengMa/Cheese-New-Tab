import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useStore } from '@/store';
import AddWidgetModal from '../modals/AddWidgetModal';

export default function Header() {
  const addWidget = useStore((state) => state.addWidget);
  const [showAddWidgetModal, setShowAddWidgetModal] = useState(false);

  return (
    <>
      <header className="flex items-center justify-end mb-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddWidgetModal(true)}
            className="btn-primary flex items-center gap-2"
            aria-label="Add widget"
          >
            <Plus size={18} />
            Add Widget
          </button>
        </div>
      </header>

      {showAddWidgetModal && (
        <AddWidgetModal
          onClose={() => setShowAddWidgetModal(false)}
          onAdd={(widget) => {
            addWidget(widget);
            setShowAddWidgetModal(false);
          }}
        />
      )}
    </>
  );
}
