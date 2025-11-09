# Chrome Landing Page

A highly customizable Chrome new tab page with drag-and-drop widgets, search functionality, and cloud sync capabilities.

## Features

- **🔍 Universal Search** - Fuzzy search across all bookmarks and quick access links
- **📚 Bookmarks Widget** - Sync and browse Chrome bookmarks with folder structure
- **⭐ Quick Access Widget** - Manage custom links with list and icon layouts
- **🎨 Customizable Grid** - Drag and drop widgets to arrange your perfect layout
- **🌓 Theme Support** - Light, dark, and auto themes
- **💾 Auto-Save** - All changes saved automatically to local storage
- **☁️ Cloud Sync** - (Coming soon) Sync settings across devices

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Chrome browser (version 90+)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Build the extension:**
   ```bash
   npm run build
   ```

3. **Load in Chrome:**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

4. **Set as new tab:**
   - The extension will automatically replace your new tab page
   - Open a new tab to see your customized landing page!

## Development

### Dev Server

Run the development server with hot reload:

```bash
npm run dev
```

Then load the `dist` folder as an unpacked extension in Chrome. The extension will auto-reload when you make changes.

### Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code
- `npm run lint:fix` - Fix linting issues
- `npm run format` - Format code with Prettier
- `npm run type-check` - Run TypeScript type checking

## Usage

### First Time Setup

1. Open a new tab - you'll see the landing page with default widgets
2. Click **"Sync"** in the Bookmarks widget to import your Chrome bookmarks
3. Add quick access links using the **"Add Link"** button
4. Drag widgets to rearrange your layout

### Search

- Type in the search bar to find bookmarks and quick access links
- Results appear in a dropdown with fuzzy matching
- Press Enter or click a result to open the link

### Bookmarks Widget

- **Sync Button** - Import bookmarks from Chrome
- **Folders** - Click to expand/collapse
- **Links** - Click to open in a new tab
- Read-only (edit bookmarks in Chrome directly)

### Quick Access Widget

- **Add Link** - Add custom links not in Chrome bookmarks
- **Layout Toggle** - Switch between list and icon grid views
- **Edit/Delete** - Hover over links to see edit and delete buttons
- **Drag to Reorder** - (Coming soon)

### Settings

Click the **Settings** button in the header to customize:

- **Theme** - Switch between light and dark modes
- **Grid Settings** - Adjust columns, row height, and spacing (coming soon)
- **Data Management** - Export, import, or reset configuration (coming soon)

## Project Structure

```
src/
├── components/          # React components
│   ├── grid/           # Grid layout components
│   ├── layout/         # Header and layout components
│   └── widgets/        # Widget components
├── services/           # Business logic and APIs
│   ├── bookmarkService.ts    # Chrome bookmarks API
│   ├── configService.ts      # Config management
│   ├── faviconService.ts     # Favicon caching
│   ├── searchService.ts      # Search functionality
│   └── storageService.ts     # Storage abstraction
├── store/              # Zustand state management
├── types/              # TypeScript type definitions
├── utils/              # Utilities and constants
├── App.tsx             # Root component
└── main.tsx            # Entry point
```

## Configuration

All configuration is stored in Chrome's local storage. You can export/import your configuration to backup or share across devices.

### Default Configuration

- **Theme**: Dark
- **Grid**: 12 columns, 100px row height, 16px gap
- **Widgets**: Search (top), Bookmarks (left), Quick Access (right)

## Troubleshooting

### Extension not loading

- Make sure you've run `npm run build` first
- Check that you're loading the `dist` folder, not the `src` folder
- Verify Developer mode is enabled in `chrome://extensions/`

### Bookmarks not syncing

- The extension needs bookmark permissions (granted in manifest)
- Refresh the page or reload the extension if sync button doesn't work
- Check browser console for errors (F12)

### Search not working

- Search requires at least 2 characters
- Make sure you've synced bookmarks or added quick access links
- Search index rebuilds when bookmarks/links change

### Layout issues

- Try refreshing the page
- Check browser zoom level (100% recommended)
- Reset layout in Settings if widgets are misaligned

## Keyboard Shortcuts

(Coming in future update)

- `Cmd/Ctrl + K` - Focus search
- `Cmd/Ctrl + ,` - Open settings
- `Escape` - Close modals/dropdowns

## Privacy

- **No tracking**: Zero analytics or telemetry
- **Local-first**: All data stored locally in your browser
- **No external requests**: Except for favicon fetching (Google Favicon API)
- **Open source**: Inspect the code to verify

## Roadmap

### Phase 1 (MVP) ✅
- [x] Grid layout system
- [x] Search widget
- [x] Bookmarks widget
- [x] Quick Access widget
- [x] Theme support
- [x] Auto-save

### Phase 2 (Coming Soon)
- [ ] Settings panel with full customization
- [ ] AWS S3 cloud sync
- [ ] Widget resize capability
- [ ] Background image support
- [ ] Keyboard shortcuts
- [ ] Import/export config

### Phase 3 (Future)
- [ ] Additional widgets (weather, notes, calendar)
- [ ] Custom CSS themes
- [ ] Browser history search
- [ ] Multi-device sync indicator

## Contributing

This is a personal project, but feedback and suggestions are welcome!

## License

MIT License - See LICENSE file for details

## Credits

Built with:
- [React](https://react.dev/) - UI framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Vite](https://vitejs.dev/) - Build tool
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Zustand](https://github.com/pmndrs/zustand) - State management
- [react-grid-layout](https://github.com/react-grid-layout/react-grid-layout) - Drag & drop grid
- [Fuse.js](https://fusejs.io/) - Fuzzy search
- [Lucide Icons](https://lucide.dev/) - Icons
