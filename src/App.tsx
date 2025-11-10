import { useEffect, useState } from 'react';
import { useStore, selectTheme } from './store';
import FaviconService from './services/faviconService';
import Header from './components/layout/Header';
import GridLayout from './components/grid/GridLayout';

// List of wallpapers in public/wallpapers folder
const WALLPAPERS = [
  '/wallpapers/Chrome%20Landing%20BG.jpg',
  // Add more wallpapers here as needed
];

function App() {
  const loadConfig = useStore((state) => state.loadConfig);
  const isLoading = useStore((state) => state.isLoading);
  const theme = useStore(selectTheme);
  const [currentWallpaper, setCurrentWallpaper] = useState('');

  useEffect(() => {
    // Load config on mount
    loadConfig();

    // Initialize favicon service
    FaviconService.init();

    // Rotate wallpaper every page open
    const wallpaperIndex = parseInt(localStorage.getItem('wallpaperIndex') || '0', 10);
    const nextIndex = (wallpaperIndex + 1) % WALLPAPERS.length;
    localStorage.setItem('wallpaperIndex', nextIndex.toString());
    const wallpaper = WALLPAPERS[wallpaperIndex];
    console.log('Setting wallpaper:', wallpaper, 'Index:', wallpaperIndex);
    setCurrentWallpaper(wallpaper);
  }, [loadConfig]);

  useEffect(() => {
    // Apply wallpaper background color removal
    console.log('Current wallpaper state:', currentWallpaper);
    if (currentWallpaper) {
      console.log('Wallpaper will be applied via div styling');
    }
  }, [currentWallpaper]);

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
    <div
      className="w-full min-h-screen p-5"
      style={{
        backgroundImage: currentWallpaper ? `url(${currentWallpaper})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      <Header />
      <GridLayout />
    </div>
  );
}

export default App;
