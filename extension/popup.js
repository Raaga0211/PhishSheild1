document.addEventListener('DOMContentLoaded', () => {
  const rescanButton = document.getElementById('rescan');
  const resultDiv = document.getElementById('result');
  
  rescanButton.addEventListener('click', async () => {
    try {
      // Show loading state
      rescanButton.disabled = true;
      rescanButton.textContent = '🔍 Scanning...';
      resultDiv.innerHTML = '<div style="color: #666;">Scanning page for phishing links...</div>';
      
      // Get active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab) {
        throw new Error('No active tab found');
      }
      
      // Execute scan on the page
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: scanPageForPhishing
      });
      
      const count = results[0]?.result || 0;
      
      // Show results
      if (count === 0) {
        resultDiv.innerHTML = '<div class="success">✅ No phishing links detected!</div>';
      } else {
        resultDiv.innerHTML = `<div class="warning">⚠️ Found ${count} suspicious link${count > 1 ? 's' : ''}!</div>`;
      }
      
    } catch (error) {
      console.error('Scan error:', error);
      resultDiv.innerHTML = '<div class="error">❌ Scan failed. Check if ML server is running.</div>';
    } finally {
      // Reset button
      rescanButton.disabled = false;
      rescanButton.textContent = '🔍 Scan Current Page';
    }
  });
});

// This function will be injected into the page
function scanPageForPhishing() {
  return new Promise(async (resolve) => {
    try {
      // Check if scanAllLinks function exists (from content script)
      if (typeof window.scanAllLinks === 'function') {
        const count = await window.scanAllLinks();
        resolve(count);
      } else {
        // Fallback: inline scan functionality
        const links = Array.from(document.querySelectorAll('a[href]'));
        let foundPhishing = 0;
        
        for (const a of links) {
          const href = a.href;
          if (!href || href.startsWith('javascript:') || href.startsWith('#')) continue;
          
          try {
            const resp = await fetch('http://localhost:5000/predict_url', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: href })
            });
            
            if (resp.ok) {
              const result = await resp.json();
              if (result.prediction === 'phishing') {
                a.style.outline = '3px solid red';
                a.title = 'PhishShield warning: suspected phishing link';
                foundPhishing++;
              }
            }
          } catch (e) {
            console.error('API Error for URL:', href, e);
          }
        }
        
        resolve(foundPhishing);
      }
    } catch (error) {
      console.error('Scan error:', error);
      resolve(0);
    }
  });
}