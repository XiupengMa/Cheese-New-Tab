# Extension Icons

The extension requires PNG icons in the following sizes:
- icon-16.png (16x16)
- icon-32.png (32x32)
- icon-48.png (48x48)
- icon-128.png (128x128)

## Quick Setup

You can use the provided `icon.svg` file to generate PNG icons:

### Option 1: Online Converter
1. Go to https://cloudconvert.com/svg-to-png
2. Upload `icon.svg`
3. Convert to PNG at each required size
4. Save as icon-16.png, icon-32.png, icon-48.png, icon-128.png

### Option 2: Using ImageMagick (if installed)
```bash
convert -background none icon.svg -resize 16x16 icon-16.png
convert -background none icon.svg -resize 32x32 icon-32.png
convert -background none icon.svg -resize 48x48 icon-48.png
convert -background none icon.svg -resize 128x128 icon-128.png
```

### Option 3: Create Your Own
Simply create PNG files with your own design at the required sizes and place them in this folder.

## Temporary Workaround

If you don't want to create icons right now, you can remove the `icons` field from `manifest.json` temporarily. The extension will work but won't have a custom icon.
