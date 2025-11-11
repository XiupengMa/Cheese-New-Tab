# Extension Icon Generation

## Design Concept

The icon features a modern, glassmorphic design representing a customizable dashboard with widgets:

- **Blue gradient background** - Represents the landing page
- **White translucent widgets** - Show the drag-and-drop widget layout
- **Grid structure** - Depicts different widget sizes and arrangements
- **Decorative elements** - Icons, search bars, and lists representing actual widget content

## Generating Icons

### Method 1: Using the HTML Generator (Recommended)

1. Open `scripts/generate-icons.html` in a web browser
2. Preview all icon sizes (16x16, 32x32, 48x48, 128x128)
3. Click "Download All Icons" button
4. Move the downloaded PNG files to the `public/` folder

### Method 2: Manual Conversion

If you have design tools like Figma, Sketch, or Inkscape:

1. Open `public/icon.svg` in your preferred tool
2. Export as PNG at these sizes:
   - 16×16 → `icon16.png`
   - 32×32 → `icon32.png`
   - 48×48 → `icon48.png`
   - 128×128 → `icon128.png`
3. Save all files to the `public/` folder

### Method 3: Command Line (using ImageMagick or similar)

```bash
# Install ImageMagick if not already installed
brew install imagemagick  # macOS
# or
sudo apt-get install imagemagick  # Linux

# Generate all sizes
cd public
for size in 16 32 48 128; do
  convert icon.svg -resize ${size}x${size} icon${size}.png
done
```

## Building the Extension

Once you have the PNG files in the `public/` folder:

```bash
npm run build
```

The build script will automatically copy the icons to the `dist/` folder along with the manifest.

## Chrome Web Store Requirements

For publishing to Chrome Web Store, you'll need:

- ✅ **16×16** - Extension favicon
- ✅ **32×32** - Extension toolbar icon
- ✅ **48×48** - Extension management page
- ✅ **128×128** - Chrome Web Store listing

Additionally for the store listing, you may want:
- **440×280** or **920×680** - Promotional images (screenshots)
- **1280×800** or **640×400** - Marquee promotional tile (optional)

## Customizing the Icon

To modify the icon design, edit `public/icon.svg`:

- Change colors by editing the gradient stops
- Adjust widget layout by modifying the `<rect>` elements
- Add new elements to represent different features
- Modify the corner radius for sharper/rounder edges

After making changes, regenerate the PNG files using one of the methods above.
