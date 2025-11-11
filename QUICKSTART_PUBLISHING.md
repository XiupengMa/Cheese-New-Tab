# Quick Start: Publishing Cheese New Tab

## 🚀 Ready to Publish? Follow These Steps

### 1. Create Distribution Package

```bash
npm run pack
```

This creates `cheese-new-tab-1.0.0.zip` ready for upload.

### 2. Take Screenshots

Open your extension and take 3-5 screenshots (1280x800):

1. **Dashboard Overview** - Show multiple widgets
2. **Bookmarks Widget** - Display folder structure
3. **Quick Access** - Icon grid with favicons
4. **Customization** - Show editing/adding widgets
5. **Search** - Demonstrate search functionality

### 3. Create Developer Account

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devcenter/)
2. Pay $5 one-time fee
3. Complete profile

### 4. Upload & Fill Store Listing

**Name:** Cheese New Tab

**Summary:**
```
Customizable new tab page with drag-and-drop widgets, bookmarks sync, and quick access links
```

**Category:** Productivity

**Language:** English (United States)

### 5. Required Information

**Privacy Policy URL:**
- Host `PRIVACY.md` on GitHub
- Use: `https://github.com/[your-username]/cheese-new-tab/blob/main/PRIVACY.md`

**Permissions Justification:**
- bookmarks: Display Chrome bookmarks
- storage: Save layouts and preferences locally
- unlimitedStorage: Cache favicons
- host_permissions: Fetch favicons from websites

### 6. Submit for Review

1. Upload `cheese-new-tab-1.0.0.zip`
2. Add screenshots
3. Fill in description (see PUBLISHING.md)
4. Submit for review
5. Wait 1-3 business days

## 📋 Checklist

- [ ] Run `npm run pack`
- [ ] Take 3-5 screenshots
- [ ] Create developer account
- [ ] Upload ZIP file
- [ ] Add screenshots
- [ ] Fill store listing
- [ ] Add privacy policy URL
- [ ] Justify permissions
- [ ] Submit for review

## 📝 Pro Tips

✅ **High-quality screenshots** - Use full 1280x800 resolution
✅ **Clear description** - Highlight key features
✅ **Respond quickly** - If review team has questions
✅ **Test thoroughly** - Before submitting

## ⚠️ Common Issues

**Rejection Reasons:**
- Missing privacy policy URL
- Unclear permission usage
- Broken functionality
- Missing icons

**Solutions:**
- Always test in fresh Chrome profile
- Host privacy policy on GitHub
- Be specific about permission needs
- Include all required icon sizes

## 🔗 Resources

- Full guide: [PUBLISHING.md](PUBLISHING.md)
- Privacy policy: [PRIVACY.md](PRIVACY.md)
- Chrome Web Store: [Developer Dashboard](https://chrome.google.com/webstore/devcenter/)
- Policies: [Program Policies](https://developer.chrome.com/docs/webstore/program-policies/)

---

Good luck! 🎉
