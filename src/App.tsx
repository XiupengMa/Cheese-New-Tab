import { useEffect } from 'react';
import { useStore, selectTheme } from './store';
import FaviconService from './services/faviconService';
import Header from './components/layout/Header';
import GridLayout from './components/grid/GridLayout';

function App() {
  const loadConfig = useStore((state) => state.loadConfig);
  const isLoading = useStore((state) => state.isLoading);
  const theme = useStore(selectTheme);

  useEffect(() => {
    // Load config on mount
    loadConfig();

    // Initialize favicon service
    FaviconService.init();
  }, [loadConfig]);

  useEffect(() => {
    // Apply theme to document
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }, [theme]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center w-full h-full">
        <div className="text-xl" style={{ color: 'var(--text-secondary)' }}>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen p-5">
      <Header />
      <GridLayout />
    </div>
  );
}

export default App;
