import { useState } from 'react';
import { Settings, Sun, Moon, Plus } from 'lucide-react';
import { useStore, selectTheme } from '@/store';
import AddWidgetModal from '../modals/AddWidgetModal';

export default function Header() {
  const toggleSettingsPanel = useStore((state) => state.toggleSettingsPanel);
  const updateConfig = useStore((state) => state.updateConfig);
  const addWidget = useStore((state) => state.addWidget);
  const theme = useStore(selectTheme);
  const [showAddWidgetModal, setShowAddWidgetModal] = useState(false);

  const handleThemeToggle = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    updateConfig({ theme: newTheme });
  };

  return (
    <>
      <header className="flex items-center justify-between mb-8">
        <h1
          className="text-2xl font-semibold"
          style={{ color: 'var(--text)' }}
        >
          Chrome Landing
        </h1>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddWidgetModal(true)}
            className="btn-primary flex items-center gap-2"
            aria-label="Add widget"
          >
            <Plus size={18} />
            Add Widget
          </button>

          <button
            onClick={handleThemeToggle}
            className="btn-secondary flex items-center gap-2"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <>
                <Sun size={18} />
                Light
              </>
            ) : (
              <>
                <Moon size={18} />
                Dark
              </>
            )}
          </button>

          <button
            onClick={toggleSettingsPanel}
            className="btn-secondary flex items-center gap-2"
            aria-label="Open settings"
          >
            <Settings size={18} />
            Settings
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
