// content.js – runs on every page

async function checkLinks() {
  const links = Array.from(document.querySelectorAll("a[href]"));
  const validLinks = links.filter(a => {
    const href = a.href;
    return href &&
      (href.startsWith("http://") || href.startsWith("https://")) &&
      !href.includes("localhost") &&
      !href.includes("127.0.0.1") &&
      !href.startsWith("chrome-extension:");
  });

  // limit to avoid overwhelming
  const toScan = validLinks.slice(0, 30);
  let results = [];

  for (const a of toScan) {
    try {
      const resp = await fetch("http://localhost:5000/predict_url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: a.href })
      });

      if (resp.ok) {
        const data = await resp.json();
        results.push({ url: a.href, ...data });

        if (data.prediction === "phishing") {
          a.style.outline = "3px solid red";
          a.title = "⚠️ PhishShield: Suspected phishing link";
        } else {
          a.style.outline = "2px solid green";
          a.title = "✅ Safe link";
        }
      }
    } catch (e) {
      console.error("Scan error:", e);
    }
  }

  // store results so popup can read
  chrome.storage.local.set({ lastScan: results });

  // notify popup (if open)

// content.js
// content.js
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "getLinks") {
    try {
      const links = Array.from(document.querySelectorAll('a[href]'))
        .map(a => a.href)
        .filter(h => h && (h.startsWith('http://') || h.startsWith('https://')));
      sendResponse({ success: true, links });
    } catch (e) {
      sendResponse({ success: false, error: e.toString() });
    }
  }
});}


// Run automatically a little after page load
setTimeout(checkLinks, 3000);
