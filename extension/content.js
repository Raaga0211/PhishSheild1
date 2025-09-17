// PhishShield Content Script
// This script runs on all pages and provides phishing detection

async function checkLink(href) {
  try {
    const resp = await fetch('http://localhost:5000/predict_url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: href })
    });
    if (!resp.ok) return null;
    const j = await resp.json();
    return j;
  } catch (e) {
    console.error('PhishShield API Error:', e);
    return null;
  }
}

function markElement(el, level) {
  if (level === 'phish') {
    el.style.outline = '3px solid red';
    el.style.outlineOffset = '2px';
  } else {
    el.style.outline = '2px solid orange';
    el.style.outlineOffset = '1px';
  }
}

async function scanAllLinks() {
  const links = Array.from(document.querySelectorAll('a[href]'));
  let foundPhishing = 0;

  for (const a of links) {
    const href = a.href;
    if (!href || href.startsWith('javascript:') || href.startsWith('#')) continue;

    const res = await checkLink(href);
    if (res && res.prediction === 'phishing') {
      markElement(a, 'phish');
      a.title = 'PhishShield warning: suspected phishing link';
      foundPhishing++;
    }
  }

  return foundPhishing;
}

async function scanGmail() {
  try {
    if (!location.hostname.includes('mail.google')) return;

    const bodies = document.querySelectorAll('div.a3s');
    for (const b of bodies) {
      // Skip if already processed
      if (b.dataset.phishShieldScanned) continue;
      b.dataset.phishShieldScanned = 'true';

      const text = b.innerText || b.textContent || '';
      if (text.length < 20) continue;

      const resp = await fetch('http://localhost:5000/predict_email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: '', body: text })
      });

      if (resp.ok) {
        const j = await resp.json();
        if (j.prediction === 'phishing') {
          const banner = document.createElement('div');
          banner.innerText = '⚠️ PhishShield: This email looks suspicious';
          banner.style.cssText = 'background:#ffdddd;color:#900;padding:8px;margin-bottom:8px;border:1px solid #900;border-radius:4px;font-weight:bold;';
          b.insertBefore(banner, b.firstChild);
        }
      }
    }
  } catch (e) {
    console.error('PhishShield Gmail scan error:', e);
  }
}

// Make functions available globally
window.scanAllLinks = scanAllLinks;
window.scanGmail = scanGmail;

// Auto-scan functionality
function initAutoScanning() {
  // Initial scan
  setTimeout(() => {
    scanAllLinks();
    scanGmail();
  }, 2000);

  // Monitor URL changes (for SPAs)
  let currentUrl = location.href;
  const urlCheckInterval = setInterval(() => {
    if (location.href !== currentUrl) {
      currentUrl = location.href;
      setTimeout(() => {
        scanAllLinks();
        scanGmail();
      }, 1000);
    }
  }, 1000);

  // Gmail-specific monitoring
  if (location.hostname.includes('mail.google')) {
    setInterval(scanGmail, 5000);
  }

  // Monitor for dynamically added content
  const observer = new MutationObserver((mutations) => {
    let shouldScan = false;
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.tagName === 'A' || node.querySelector('a')) {
              shouldScan = true;
              break;
            }
          }
        }
      }
    });

    if (shouldScan) {
      setTimeout(scanAllLinks, 500);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAutoScanning);
} else {
  initAutoScanning();
}

console.log('PhishShield content script loaded');