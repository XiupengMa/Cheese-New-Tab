# Publishing Cheese New Tab to Chrome Web Store

## Pre-Publishing Checklist

- ✅ Extension name: **Cheese New Tab**
- ✅ Version: 1.0.0
- ✅ Icons: 16x16, 32x32, 48x48, 128x128 (in `public/icons/`)
- ✅ Manifest v3 compliant
- ✅ All features tested and working

## Step 1: Build the Extension

```bash
npm run build
```

This creates the `dist/` folder with all necessary files.

## Step 2: Create Distribution Package

```bash
npm run pack
```

This creates `cheese-new-tab-1.0.0.zip` ready for upload to Chrome Web Store.

## Step 3: Create Chrome Web Store Developer Account

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devcenter/)
2. Pay the one-time $5 developer registration fee
3. Complete your developer profile

## Step 4: Upload Your Extension

1. Click **"New Item"** in the developer dashboard
2. Upload `cheese-new-tab-1.0.0.zip`
3. Fill in the store listing information (see below)

## Step 5: Store Listing Information

### Primary Information

**Extension Name:**
```
Cheese New Tab
```

**Summary (132 characters max):**
```
Customizable new tab page with drag-and-drop widgets, bookmarks sync, and quick access links
```

**Description:**
```
Transform your Chrome new tab into a personalized dashboard with Cheese New Tab!

🎨 CUSTOMIZABLE LAYOUT
• Drag-and-drop widget system with responsive grid
• Resize widgets to fit your workflow
• Beautiful glassmorphism design with liquid glass effects

📚 SMART BOOKMARKS
• Sync Chrome bookmarks automatically
• Organize by folders with collapsible structure
• Search through all your bookmarks instantly
• Icon and list view modes with adjustable sizes

⚡ QUICK ACCESS
• Create custom link collections
• Add frequently visited sites
• Switch between icon grid and list layouts
• Fetch real favicons automatically (even for authenticated internal sites)

🔍 POWERFUL SEARCH
• Search across bookmarks and quick access links
• Fuzzy matching finds what you need fast
• Keyboard-friendly interface

🎯 FEATURES
• Multiple widget types: Search, Bookmarks, Quick Access
• Custom wallpaper support
• Edit widget names with emoji icons
• Persistent storage - your layout is saved
• Clean, modern interface
• Fast and lightweight

Perfect for:
• Power users who want organized access to their tools
• Professionals managing multiple projects
• Anyone who wants a beautiful, functional new tab

Privacy-First: All data is stored locally on your device. No tracking, no analytics, no data collection.

Open source and actively maintained.
```

**Category:**
```
Productivity
```

**Language:**
```
English (United States)
```

### Visual Assets

#### Required Screenshots (1280x800 or 640x400)

Take 3-5 screenshots showing:
1. **Overview** - Full dashboard with multiple widgets
2. **Bookmarks Widget** - Showing folder structure and search
3. **Quick Access Widget** - Icon grid view with favicons
4. **Customization** - Adding/editing widgets
5. **Search** - Search widget in action

To take screenshots:
1. Open your extension in Chrome
2. Set up a nice layout with sample data
3. Use browser at 1280x800 resolution
4. Use screenshot tool (Cmd+Shift+4 on Mac, Win+Shift+S on Windows)
5. Optionally add captions using image editor

#### Small Promo Tile (440x280) - Optional but Recommended

Create a promotional image with:
- Extension icon
- "Cheese New Tab" text
- Tagline: "Your Personalized Chrome Dashboard"
- Background matching extension theme

### Privacy & Permissions

**Privacy Policy URL:**
```
https://github.com/[your-username]/cheese-new-tab/blob/main/PRIVACY.md
```

**Justification for Permissions:**

- **bookmarks**: Required to sync and display Chrome bookmarks in the Bookmarks widget
- **storage**: Required to save widget layouts, configurations, and user preferences locally
- **unlimitedStorage**: Required to cache favicons and store bookmark data without size limits
- **host_permissions (https://\*/\*, http://\*/\*)**: Required to fetch favicons from websites for Quick Access and Bookmarks widgets

### Pricing & Distribution

- **Pricing:** Free
- **Visibility:** Public
- **Distribution:** All regions

## Step 6: Submit for Review

1. Review all information carefully
2. Click **"Submit for Review"**
3. Review typically takes 1-3 business days

## Post-Publishing

### Monitor Reviews
- Respond to user feedback promptly
- Address bugs and feature requests

### Version Updates
1. Update version in `manifest.json` and `package.json`
2. Run `npm run build`
3. Run `npm run pack`
4. Upload new version to dashboard
5. Submit for review

### Marketing
- Share on social media
- Post on Product Hunt
- Write a blog post
- Share on Reddit (r/chrome, r/chrome_extensions)
- Add to your GitHub profile

## Troubleshooting

### Common Rejection Reasons

1. **Missing Privacy Policy** - Add PRIVACY.md and host it publicly
2. **Unclear Permission Usage** - Make sure justifications are clear
3. **Broken Functionality** - Test thoroughly before submitting
4. **Icon Issues** - Ensure all icon sizes are provided

### If Rejected

1. Read the rejection email carefully
2. Fix the issues mentioned
3. Resubmit with explanation of changes

## Resources

- [Chrome Web Store Developer Policies](https://developer.chrome.com/docs/webstore/program-policies/)
- [Manifest V3 Migration Guide](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Store Listing Best Practices](https://developer.chrome.com/docs/webstore/best_listing/)
