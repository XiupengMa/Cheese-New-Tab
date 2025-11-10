/**
 * Background service worker for Chrome extension
 * Handles favicon fetching using chrome:// URLs which only work in service worker context
 */

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.type === "GET_FAVICON") {
    getFaviconAsDataUrl(request.url)
      .then((dataUrl) => sendResponse({ dataUrl }))
      .catch((error) => {
        console.error("Failed to get favicon:", error);
        sendResponse({ dataUrl: null });
      });
    return true; // Keep channel open for async response
  }
});

/**
 * Fetch favicon using chrome://favicon/ URL and convert to data URL
 */
async function getFaviconAsDataUrl(pageUrl: string): Promise<string | null> {
  console.log("Background: Attempting to fetch favicon for:", pageUrl);

  // Try multiple chrome:// favicon URL formats
  const formats = [
    `chrome://favicon2/?size=32&scale_factor=1x&page_url=${encodeURIComponent(pageUrl)}`,
    `chrome://favicon/size/32@1x/${pageUrl}`,
    `chrome://favicon/${pageUrl}`,
  ];

  for (const faviconUrl of formats) {
    try {
      console.log("Background: Trying format:", faviconUrl);

      const response = await fetch(faviconUrl);
      if (!response.ok) {
        console.warn("Background: Format failed:", faviconUrl, response.status);
        continue;
      }

      const blob = await response.blob();
      if (blob.size === 0 || !blob.type.startsWith('image/')) {
        console.warn("Background: Invalid blob from:", faviconUrl);
        continue;
      }

      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          console.log("Background: SUCCESS! Got favicon from:", faviconUrl);
          resolve(result);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.warn("Background: Error with format:", faviconUrl, error);
      continue;
    }
  }

  console.error("Background: All favicon fetch attempts failed for:", pageUrl);
  return null;
}
